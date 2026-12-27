/* Motor 3D: boneco articulado de 1,70 m, estação ME200 e acessórios.
   Eixos: x = lado (esquerda do boneco +), y = altura, z = frente. Medidas em metros. */
const Motor = (() => {
  const T = THREE, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), R = Math.PI / 180;
  const COR = { osso: 0xefe6da, musculo: 0xe2d5c5, junta: 0xdad1c5, forte: 0xff4a2b, medio: 0xffa58c, ferro: 0x14252b, estofo: 0x2a3f47, aco: 0xc3d0d3, placa: 0x3a5058, cabo: 0xffffff, tenis: 0x16282e, sola: 0xffffff, tapete: 0x2f7280 };
  const L = { coxa: .42, canela: .41, braco: .29, ante: .25, pega: .07, col1: .2, col2: .31, omb: .185, quad: .095 };
  const tom = c => new T.Color(c).convertSRGBToLinear();
  const std = (c, r = .72, m = 0) => new T.MeshStandardMaterial({ color: tom(c), roughness: r, metalness: m });

  /* ---------- solução da pose ---------- */
  const espelha = a => a && [-a[0], ...a.slice(1)];
  const mistura = (a, b, t) => Array.isArray(a) ? a.map((v, i) => v + ((b[i] ?? v) - v) * t) : typeof a === 'number' ? a + (b - a) * t : a;
  const BASE = { hip: [0, .893, 0], pel: 0, chest: 0, roll: 0, head: 0, f: [.1, .07, 0], k: [.12, 0, 1], fp: 0, arm: [3, 8, 10, 0], e: [.5, -.4, -1], sh: 0, bar: 0 };
  const completa = p => {
    const q = { ...BASE, ...p };
    if (p.pel !== undefined && p.chest === undefined) q.chest = p.pel;
    if (p.head === undefined) q.head = q.chest * .55;
    q.fR = p.fR || espelha(q.f); q.kR = p.kR || espelha(q.k); q.fpR = p.fpR ?? q.fp;
    q.armR = p.armR || q.arm; q.eR = p.eR || espelha(q.e);
    if (q.leg) q.legR = p.legR === undefined ? q.leg : p.legR;
    if (q.h) q.hR = p.hR || espelha(q.h);
    if (q.wr !== undefined) q.wrR = p.wrR ?? q.wr;
    return q;
  };
  const entre = (a, b, t) => { const o = {}; for (const k in a) o[k] = b[k] == null || a[k] == null ? a[k] : mistura(a[k], b[k], t); return o; };
  const troca = p => { // lados trocados
    const q = { ...p }, inv = (a, b, m) => { const x = p[a], y = p[b]; q[a] = m ? espelha(y) : y; q[b] = m ? espelha(x) : x; };
    inv('f', 'fR', 1); inv('k', 'kR', 1); inv('e', 'eR', 1); if (p.h) inv('h', 'hR', 1);
    inv('fp', 'fpR'); inv('arm', 'armR'); if (p.leg !== undefined || p.legR !== undefined) inv('leg', 'legR'); if (p.wr !== undefined) inv('wr', 'wrR');
    return q;
  };
  const dir = (pitch, abd, s) => { const p = pitch * R, a = abd * R; return V(s * Math.sin(a), -Math.cos(a) * Math.cos(p), Math.cos(a) * Math.sin(p)); };
  const ik = (a, alvo, l1, l2, polo) => {
    const d = alvo.clone().sub(a); let n = Math.min(Math.max(d.length(), .05), (l1 + l2) * .9995); d.normalize();
    const c = (l1 * l1 + n * n - l2 * l2) / (2 * l1 * n), s = Math.sqrt(Math.max(0, 1 - c * c));
    const q = polo.clone().addScaledVector(d, -polo.dot(d)).normalize();
    return { meio: a.clone().addScaledVector(d, l1 * c).addScaledVector(q, l1 * s), fim: a.clone().addScaledVector(d, n), polo: q };
  };
  function resolve(p) {
    const J = {}, giro = ang => { const m = new T.Matrix4().makeRotationZ(-p.roll * R).multiply(new T.Matrix4().makeRotationX(ang * R)); return { x: V(1, 0, 0).applyMatrix4(m), y: V(0, 1, 0).applyMatrix4(m), z: V(0, 0, 1).applyMatrix4(m) }; };
    J.B = giro(p.pel); J.C = giro(p.chest); J.H = giro(p.head);
    J.hip = V(...p.hip); J.cint = J.hip.clone().addScaledVector(J.B.y, L.col1); J.pesc = J.cint.clone().addScaledVector(J.C.y, L.col2);
    for (const [s, i] of [[1, 'L'], [-1, 'R']]) {
      const r = i === 'R', o = J[i] = {}, g = k => r ? p[k + 'R'] : p[k];
      o.quad = J.hip.clone().addScaledVector(J.B.x, s * L.quad);
      const leg = g('leg');
      if (leg) {
        const d1 = dir(leg[0], leg[1], s), ang = leg[0] - leg[2], d2 = dir(ang, leg[1], s);
        o.joelho = o.quad.clone().addScaledVector(d1, L.coxa); o.torn = o.joelho.clone().addScaledVector(d2, L.canela);
        o.poloJ = V(0, Math.sin(leg[0] * R), Math.cos(leg[0] * R)); const a = (ang - g('fp')) * R; o.pe = V(0, Math.sin(a), Math.cos(a));
      } else {
        const q = ik(o.quad, V(...g('f')), L.coxa, L.canela, V(...g('k')).normalize());
        o.joelho = q.meio; o.torn = q.fim; o.poloJ = q.polo; const a = -g('fp') * R; o.pe = V(p.roll ? 0 : s * .12 * Math.cos(a), Math.sin(a), Math.cos(a)).normalize();
      }
      o.omb = J.pesc.clone().addScaledVector(J.C.y, -.045 + p.sh).addScaledVector(J.C.x, s * L.omb);
      const h = g('h');
      if (h) {
        const wr = g('wr'), q = ik(o.omb, V(...h), L.braco, L.ante + (wr === undefined ? L.pega : 0), V(...g('e')).normalize());
        o.cot = q.meio; o.poloC = q.polo; const d = q.fim.clone().sub(q.meio).normalize();
        o.pulso = o.cot.clone().addScaledVector(d, L.ante); o.dir = wr === undefined ? d : V(0, Math.sin(wr * R), Math.cos(wr * R));
      } else {
        const a = g('arm'), d1 = dir(a[0], a[1], s), d2 = dir(a[0] + a[2], a[1] - a[3], s);
        o.cot = o.omb.clone().addScaledVector(d1, L.braco); o.pulso = o.cot.clone().addScaledVector(d2, L.ante); o.dir = d2;
        o.poloC = d1.clone().addScaledVector(d2, -1); if (o.poloC.lengthSq() < .003) o.poloC.set(0, -Math.sin(a[0] * R), -Math.cos(a[0] * R)); o.poloC.normalize();
      }
      o.mao = o.pulso.clone().addScaledVector(o.dir, L.pega);
    }
    return J;
  }

  /* ---------- peças ---------- */
  const G = { esf: new T.SphereGeometry(1, 22, 16), cil: new T.CylinderGeometry(1, 1, 1, 14) };
  const malha = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
  const elip = (m, rx, ry, rz, x = 0, y = 0, z = 0) => { const o = malha(G.esf, m); o.scale.set(rx, ry, rz); o.position.set(x, y, z); return o; };
  const torno = (pts, m, achata = 1) => { const o = malha(new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), 22), m); o.scale.z = achata; return o; };
  const caixa = (w, h, d, m, r = .012) => {
    r = Math.min(r, w / 2.2, h / 2.2, d / 2.2); const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r;
    s.moveTo(-a, -b - r); s.lineTo(a, -b - r); s.quadraticCurveTo(a + r, -b - r, a + r, -b); s.lineTo(a + r, b); s.quadraticCurveTo(a + r, b + r, a, b + r); s.lineTo(-a, b + r); s.quadraticCurveTo(-a - r, b + r, -a - r, b); s.lineTo(-a - r, -b); s.quadraticCurveTo(-a - r, -b - r, -a, -b - r);
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r * .6, bevelEnabled: true, bevelSize: 0.0001, bevelThickness: r * .6, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(d - 2 * r * .6) / 2); return malha(g, m);
  };
  const eixo = (g, x, y, z, p) => { g.matrix.makeBasis(x, y, z); g.matrix.setPosition(p); g.matrixAutoUpdate = false; g.matrixWorldNeedsUpdate = true; };
  const osso = (g, a, b, frente) => { const y = a.clone().sub(b).normalize(), z = frente.clone().addScaledVector(y, -frente.dot(y)).normalize(), x = y.clone().cross(z); eixo(g, x, y, z, a); };
  const haste = (r, m) => { const o = malha(G.cil, m); o.userData.r = r; return o; };
  const liga = (o, a, b) => { const y = b.clone().sub(a), n = y.length() || .001; y.divideScalar(n); const t = Math.abs(y.y) > .9 ? V(1, 0, 0) : V(0, 1, 0), x = t.clone().cross(y).normalize(), z = x.clone().cross(y), r = o.userData.r; eixo(o, x.multiplyScalar(r), y.multiplyScalar(n), z.multiplyScalar(r), a.clone().add(b).multiplyScalar(.5)); };

  function corpo() {
    const raiz = new T.Group(), mus = {}, base = std(COR.osso), junta = std(COR.junta);
    const M = n => mus[n] = mus[n] || std(COR.musculo, .6);
    const add = (g, ...os) => { os.forEach(o => g.add(o)); return g; }, novo = () => { const g = new T.Group(); raiz.add(g); return g; };
    const P = { quadril: novo(), torax: novo(), cabeca: novo(), L: {}, R: {} };
    add(P.quadril, torno([[0, -.085], [.06, -.082], [.115, -.04], [.133, .02], [.124, .1], [.116, .2], [.05, .24], [0, .25]], base, .7),
      elip(M('gluteo'), .066, .074, .06, .055, -.03, -.055), elip(M('gluteo'), .066, .074, .06, -.055, -.03, -.055),
      ...[-1, 1].flatMap(s => [.085, .143].map(y => elip(M('abdomen'), .031, .029, .02, s * .031, y, .078))));
    add(P.torax, torno([[0, -.03], [.08, -.02], [.116, .02], [.137, .09], [.155, .17], [.15, .23], [.105, .285], [.045, .315], [0, .32]], base, .68),
      ...[-1, 1].flatMap(s => [
        elip(M('peito'), .073, .055, .034, s * .067, .2, .086), elip(M('costas'), .058, .105, .046, s * .098, .13, -.055),
        elip(M('trapezio'), .072, .032, .036, s * .058, .283, -.022), elip(M('trapezio'), .036, .095, .024, s * .03, .2, -.088),
        elip(M('lombar'), .024, .1, .024, s * .03, .01, -.072),
        elip(M('abdomen'), .031, .028, .02, s * .031, .005, .08), elip(M('abdomen'), .031, .027, .02, s * .032, .063, .086)]));
    const pesc = malha(new T.CylinderGeometry(.043, .052, .11, 16), base); pesc.position.y = .035;
    add(P.cabeca, pesc, elip(base, .073, .1, .086, 0, .17, .012), elip(base, .05, .05, .056, 0, .098, .024), elip(junta, .012, .018, .014, 0, .155, .098), elip(junta, .014, .024, .016, .073, .16, 0), elip(junta, .014, .024, .016, -.073, .16, 0));
    P.barriga = elip(M('respira'), .095, .085, .05, 0, .11, .055); P.quadril.add(P.barriga); P.barriga.visible = false;
    for (const [s, i] of [[1, 'L'], [-1, 'R']]) {
      const o = P[i];
      o.coxa = add(novo(), torno([[0, .06], [.05, .045], [.074, 0], [.074, -.1], [.062, -.24], [.05, -.36], [.047, -.42], [0, -.46]], base),
        elip(M('quadriceps'), .042, .155, .04, 0, -.18, .042), elip(M('quadriceps'), .038, .14, .042, s * .04, -.2, .018), elip(M('quadriceps'), .032, .07, .032, -s * .03, -.31, .026),
        elip(M('posterior'), .034, .15, .036, .024, -.2, -.04), elip(M('posterior'), .034, .15, .036, -.024, -.2, -.04));
      o.canela = add(novo(), torno([[0, .045], [.044, .02], [.047, -.03], [.046, -.12], [.036, -.26], [.03, -.36], [.031, -.41], [0, -.44]], base),
        elip(M('panturrilha'), .031, .098, .036, .02, -.125, -.026), elip(M('panturrilha'), .031, .09, .034, -.02, -.12, -.026), elip(junta, .032, .036, .022, 0, .0, .036));
      const pe = o.pe = novo(), tenis = std(COR.tenis), sola = std(COR.sola); const sl = caixa(.084, .022, .245, sola, .01); sl.position.set(0, -.059, .05);
      add(pe, sl, elip(tenis, .042, .042, .115, 0, -.032, .058), elip(tenis, .04, .058, .05, 0, -.012, -.022));
      o.braco = add(novo(), torno([[0, .04], [.036, .025], [.042, -.02], [.038, -.12], [.034, -.22], [.033, -.29], [0, -.32]], base),
        elip(M('ombro'), .058, .078, .06, s * .006, -.022, 0), elip(M('biceps'), .031, .088, .031, 0, -.155, .021), elip(M('triceps'), .034, .1, .031, 0, -.14, -.02));
      o.ante = add(novo(), torno([[0, .032], [.032, .018], [.034, -.04], [.031, -.12], [.022, -.22], [.021, -.25], [0, -.27]], base),
        elip(M('antebraco'), .026, .09, .031, .014, -.085, 0), elip(M('antebraco'), .026, .086, .031, -.014, -.085, 0));
      o.mao = add(novo(), elip(base, .027, .05, .034, 0, -.06, 0), elip(base, .014, .03, .014, 0, -.045, .03));
    }
    P.aplica = (J, t) => {
      eixo(P.quadril, J.B.x, J.B.y, J.B.z, J.hip); eixo(P.torax, J.C.x, J.C.y, J.C.z, J.cint); eixo(P.cabeca, J.H.x, J.H.y, J.H.z, J.pesc);
      for (const i of ['L', 'R']) { const o = P[i], j = J[i];
        osso(o.coxa, j.quad, j.joelho, j.poloJ); osso(o.canela, j.joelho, j.torn, j.poloJ);
        const z = j.pe, y0 = V(0, 1, 0).applyAxisAngle(V(1, 0, 0), 0), eixoX = Math.abs(z.y) > .999 ? V(1, 0, 0) : (z.z >= 0 ? y0.clone().cross(z) : z.clone().cross(y0)).normalize(); const x = eixoX.lengthSq() ? eixoX : V(1, 0, 0), y = z.clone().cross(x); eixo(o.pe, x, y, z, j.torn);
        const fr = j.poloC.clone().multiplyScalar(-1); osso(o.braco, j.omb, j.cot, fr); osso(o.ante, j.cot, j.pulso, fr); osso(o.mao, j.pulso, j.mao, fr); }
    };
    P.destaca = (m1, m2, t) => { const f = tom(COR.forte), md = tom(COR.medio), b = tom(COR.musculo);
      for (const n in mus) { const m = mus[n], p = m1.includes(n), s = m2.includes(n); m.color.copy(p ? f : s ? md : b); m.emissive.copy(p ? f : b).multiplyScalar(p ? .1 + .35 * t : 0); } };
    P.raiz = raiz; return P;
  }

  /* ---------- estação ME200 ---------- */
  function estacao(cfg) {
    const g = new T.Group(), fe = std(COR.ferro, .45, .3), pad = std(COR.estofo, .85), aco = std(COR.aco, .3, .6), pl = std(COR.placa, .5, .2), br = std(COR.cabo, .5);
    const poe = (o, x, y, z) => { o.position.set(x, y, z); g.add(o); return o; };
    const vira = cfg.vira ? -1 : 1, oz = cfg.oz || 0, W = (x, y, z) => V(vira * x, y, vira * z + oz);
    g.rotation.y = cfg.vira ? Math.PI : 0; g.position.z = oz;
    poe(caixa(.06, .05, 1.38, fe), 0, .03, -.03); poe(caixa(.7, .05, .06, fe), 0, .03, -.7); poe(caixa(.5, .05, .06, fe), 0, .03, .62);
    poe(caixa(.06, 2.05, .06, fe), 0, 1.04, -.32); poe(caixa(.06, 2.05, .06, fe), 0, 1.04, -.72); poe(caixa(.06, .06, 1.04, fe), 0, 2.08, -.24);
    for (const x of [-.085, .085]) { const h = malha(new T.CylinderGeometry(.009, .009, 2, 8), aco); poe(h, x, 1.05, -.54); }
    const sobe = new T.Group(); g.add(sobe); const n = 5;
    for (let i = 0; i < 13; i++) { const c = caixa(.25, .033, .13, pl, .006); c.position.set(0, .085 + i * .037, -.54); (i >= 13 - n ? sobe : g).add(c); }
    const pino = malha(G.cil, br); pino.scale.set(.008, .07, .008); pino.rotation.x = Math.PI / 2; pino.position.set(0, .085 + 8 * .037, -.46); sobe.add(pino);
    poe(caixa(.3, .42, .075, pad, .03), 0, .465, .2).rotation.x = Math.PI / 2; poe(caixa(.06, .4, .06, fe), 0, .24, .3); poe(caixa(.05, .05, .7, fe), 0, .405, .02);
    poe(caixa(.25, .68, .075, pad, .03), 0, .95, -.17); poe(caixa(.05, .05, .16, fe), 0, .95, -.26);
    const roda = (y, z) => { const c = malha(new T.CylinderGeometry(.05, .05, .025, 20), aco); c.rotation.z = Math.PI / 2; poe(c, 0, y, z); };
    roda(2.0, .25); roda(2.0, -.54); roda(.12, .64);
    const fora = new T.Group(), rolo = () => { const o = haste(.042, pad); fora.add(o); return o; }, h = (r, m) => { const o = haste(r, m); fora.add(o); return o; };
    const fixo = rolo(); liga(fixo, W(-.2, .53, .45), W(.2, .53, .45));
    const braco = h(.018, fe), rol = rolo(), cabo = h(.0045, br), subida = h(.0045, br), bL = h(.017, fe), bR = h(.017, fe), pL = h(.02, pad), pR = h(.02, pad), tr = h(.022, fe);
    liga(tr, W(-.3, 1.7, -.3), W(.3, 1.7, -.3));
    const alca = h(.012, aco), cinta = h(.043, pad); alca.visible = cinta.visible = false;
    const alto = W(0, 1.96, .27), baixo = W(0, .14, .67), piv = W(0, .47, .45);
    const mv = (J, t) => {
      const modo = cfg.modo, mm = (a, b) => a.clone().add(b).multiplyScalar(.5);
      sobe.position.y = modo === 'solta' ? 0 : t * (cfg.sobe || .32); liga(subida, V(0, 0, 0).copy(W(0, .55 + sobe.position.y, -.54)), W(0, 1.97, -.54));
      const s = x => vira * x;
      if (modo === 'press') { liga(bL, W(.24, 1.7, -.3), J.L.mao); liga(bR, W(-.24, 1.7, -.3), J.R.mao); liga(pL, J.L.mao.clone().add(V(-.06, 0, 0)), J.L.mao.clone().add(V(.06, 0, 0))); liga(pR, J.R.mao.clone().add(V(-.06, 0, 0)), J.R.mao.clone().add(V(.06, 0, 0))); }
      else if (modo === 'voador') { const f = (o, p, j, x) => { const atras = j.cot.clone().sub(j.mao).normalize(); const fr = V(-.25 * x, 0, .97); liga(o, W(x * .3, 1.7, -.3), j.mao.clone().addScaledVector(fr, .05)); p.userData.r = .036; liga(p, j.mao.clone().addScaledVector(fr, .055), j.cot.clone().addScaledVector(fr, .055)); }; f(bL, pL, J.L, 1); f(bR, pR, J.R, -1); }
      else { for (const [o, p, x] of [[bL, pL, .3], [bR, pR, -.3]]) { liga(o, W(x, 1.7, -.3), W(x, .98, -.36)); liga(p, W(x, .98, -.36), W(x, .98, -.24)); } }
      let rolP = W(0, .14, .5);
      if (modo === 'extensora') rolP = mm(J.L.torn, J.R.torn).add(V(0, .07, .0)).add(J.L.pe.clone().multiplyScalar(.065));
      if (modo === 'flexora') rolP = J.L.torn.clone().addScaledVector(J.L.pe, -.085).setX(0);
      liga(braco, piv, rolP); liga(rol, rolP.clone().add(V(-.2, 0, 0)), rolP.clone().add(V(.2, 0, 0)));
      cabo.visible = ['alta', 'baixa', 'tornozelo'].includes(modo);
      if (cabo.visible) { const m = modo === 'tornozelo' ? J.L.torn : mm(J.L.mao, J.R.mao); liga(cabo, modo === 'alta' ? alto : baixo, m);
        if (modo === 'tornozelo') { cinta.visible = true; const d = J.L.torn.clone().sub(J.L.joelho).normalize(); liga(cinta, J.L.torn.clone().addScaledVector(d, -.06), J.L.torn.clone().addScaledVector(d, .0)); }
        else { alca.visible = true; const x = J.L.mao.clone().sub(J.R.mao); const e = cfg.barra ?? .06; x.normalize(); liga(alca, J.R.mao.clone().addScaledVector(x, -e), J.L.mao.clone().addScaledVector(x, e)); } }
    };
    const tudo = new T.Group(); tudo.add(g, fora); return { obj: tudo, mv };
  }

  /* ---------- halteres e outros ---------- */
  function halter(tipo, lado) {
    const g = new T.Group(), a = std(COR.ferro, .5, .2), c = std(COR.aco, .3, .6), h = malha(new T.CylinderGeometry(.013, .013, .2, 12), c); g.add(h);
    for (const s of [-1, 1]) for (const [r, y, e] of [[.056, .082, .026], [.044, .107, .022]]) { const d = malha(new T.CylinderGeometry(r, r, e, 24), a); d.position.y = s * y; g.add(d); }
    return { obj: g, mv: (J, t, ang) => {
      if (tipo === 'colo') { const p = J.hip.clone().addScaledVector(J.B.z, .15).addScaledVector(J.B.y, .02); eixo(g, V(0, 1, 0), V(1, 0, 0), V(0, 0, -1), p); return; }
      const j = J[lado], d = j.dir; let y;
      if (tipo === 'x') y = V(1, 0, 0); else if (tipo === 'f') y = V(0, 0, 1); else if (tipo === 'v') y = V(0, 1, 0); else if (tipo === 'giro') y = V(Math.cos(ang * R), Math.sin(ang * R), 0); else y = V(1, 0, 0).cross(d);
      y.addScaledVector(d, -y.dot(d) * (tipo === 'v' ? 0 : 1)).normalize(); const z = Math.abs(y.x) > .9 ? V(0, 1, 0) : V(1, 0, 0), x = y.clone().cross(z).normalize(), zz = x.clone().cross(y);
      const p = tipo === 'v' ? J.L.mao.clone().add(J.R.mao).multiplyScalar(.5) : j.mao; eixo(g, x, y, zz, p); } };
  }
  const BASEFIXO = { barra: () => { const g = new T.Group(), a = std(COR.aco, .3, .6), f = std(COR.ferro, .5, .2); const b = malha(new T.CylinderGeometry(.016, .016, 1.3, 14), a); b.rotation.z = Math.PI / 2; b.position.y = 2.15; g.add(b); for (const s of [-1, 1]) { const p = caixa(.05, 2.2, .05, f); p.position.set(s * .63, 1.1, 0); const q = caixa(.05, .05, .8, f); q.position.set(s * .63, .03, 0); g.add(p, q); } return g; },
    tapete: () => { const c = caixa(.66, .016, 1.95, std(COR.tapete, .95), .004); c.position.y = .008; return c; },
    banco: a => { const [x, y, z, w = .32, d = .42] = a; const g = new T.Group(), s = caixa(w, .07, d, std(COR.estofo, .85), .02); s.position.set(x, y - .035, z); g.add(s); for (const k of [-1, 1]) { const p = caixa(w * .8, y - .06, .05, std(COR.ferro, .5, .2)); p.position.set(x, (y - .06) / 2, z + k * d * .33); g.add(p); } return g; },
    degrau: a => { const c = caixa(.62, a[1], .3, std(COR.estofo, .8), .02); c.position.set(0, a[1] / 2, a[0]); return c; } };
  function corda() { const g = new T.Group(), m = std(COR.cabo, .6), n = 22, hs = Array.from({ length: n }, () => { const o = haste(.007, m); g.add(o); return o; });
    return { obj: g, mv: (J, t, ang) => { const a = J.L.mao, b = J.R.mao, c = Math.cos(ang), s = Math.sin(ang), p = []; for (let i = 0; i <= n; i++) { const u = i / n * Math.PI, r = Math.sin(u) ** .6, x = Math.cos(u) * (a.x + .08 * r), mid = (a.y + b.y) / 2, k = c < 0 ? mid - .035 : 1.86 - mid; p.push(V(x, mid + c * r * k, a.z * (1 - r) + s * r * .75)); } hs.forEach((o, i) => liga(o, p[i], p[i + 1])); } }; }

  /* ---------- palco ---------- */
  const suave = t => t * t * (3 - 2 * t);
  class Palco {
    constructor(w, h, opts = {}) {
      this.r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opts.foto }); this.r.setPixelRatio(opts.foto ? 1 : Math.min(2, devicePixelRatio || 1)); this.r.outputEncoding = T.sRGBEncoding;
      this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFSoftShadowMap; this.el = this.r.domElement;
      this.cena = new T.Scene(); this.cam = new T.PerspectiveCamera(28, 1, .1, 30);
      this.cena.add(new T.HemisphereLight(0xffffff, 0x4f8c97, .62)); const s = new T.DirectionalLight(0xfff1e4, .72); s.position.set(1.8, 4, 2.6); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -2, right: 2, top: 2.4, bottom: -1.6, near: .5, far: 9 }); s.shadow.bias = -.0012; s.shadow.normalBias = .012; this.cena.add(s); this.sol = s; const f = new T.DirectionalLight(0xbfe9f0, .28); f.position.set(-3, 2, -3); this.cena.add(f);
      const ch = new T.Mesh(new T.PlaneGeometry(12, 12), new T.ShadowMaterial({ opacity: .3 })); ch.rotation.x = -Math.PI / 2; ch.receiveShadow = true; this.cena.add(ch);
      this.corpo = corpo(); this.cena.add(this.corpo.raiz); this.props = new T.Group(); this.cena.add(this.props); this.az = 0; this.vel = 1; this.t0 = 0; this.tempo = 0; this.rodando = false; this.tam(w, h);
    }
    tam(w, h) { if (!w || !h || (w === this.w && h === this.h)) return; this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
    limpa() { this.props.traverse(o => { if (o.geometry && !Object.values(G).includes(o.geometry)) o.geometry.dispose(); if (o.material) o.material.dispose(); }); this.cena.remove(this.props); this.props = new T.Group(); this.cena.add(this.props); }
    exercicio(ex) {
      this.ex = ex; this.limpa(); this.din = []; const d = ex.d; this.A = completa(d.a || {}); this.B = completa({ ...(d.a || {}), ...(d.b || {}) }); this.tempo = 0;
      const poe = o => { if (o.obj) { this.props.add(o.obj); if (o.mv) this.din.push(o); } else this.props.add(o); };
      if (d.st) poe(estacao(d.st)); if (d.db) { const l = d.dbLado || ['L', 'R']; (['v', 'colo'].includes(d.db) ? ['L'] : l).forEach(i => poe(halter(d.db, i))); }
      if (d.barra) poe(BASEFIXO.barra()); if (d.tapete) poe(BASEFIXO.tapete()); if (d.banco) poe(BASEFIXO.banco(d.banco)); if (d.degrau) poe(BASEFIXO.degrau(d.degrau)); if (d.corda) poe(corda());
      this.corpo.barriga.visible = !!d.respira; this.az = 0; this.el0 = 0;
    }
    ciclo() { return this.ex.d.tempo || [1, .5, 2, .5]; }
    /* devolve {t: 0..1, fase: 0 esforço, 1 pausa, 2 volta, 3 pausa, n: ciclos} */
    fase(s) { const c = this.ciclo(), tot = c.reduce((a, b) => a + b, 0), n = Math.floor(s / tot); let x = s - n * tot, i = 0; while (i < 3 && x >= c[i]) x -= c[i++]; const u = c[i] ? x / c[i] : 0; return { t: i === 0 ? suave(u) : i === 1 ? 1 : i === 2 ? 1 - suave(u) : 0, fase: i, n, r: c[i] - x, d: c[i] }; }
    pose(s) {
      const d = this.ex.d, F = this.fase(s); let p, t = F.t, ang = 0;
      if (d.fn) { const w = s * (d.ritmo || 1) * Math.PI * 2, sn = Math.sin(w), cs = Math.cos(w), a = d.amp || 1, pos = x => Math.max(0, x); t = Math.abs(sn);
        if (d.fn === 'anda') p = completa({ ...d.a, hip: [0, .872 + .012 * Math.cos(2 * w), 0], leg: [sn * 26 * a, 2, 8 + 48 * pos(cs) * a], legR: [-sn * 26 * a, 2, 8 + 48 * pos(-cs) * a], arm: d.db ? [3 - sn * 5, 9, 6, 0] : [-sn * 28 * a, 6, 28, 0], armR: d.db ? [3 + sn * 5, 9, 6, 0] : [sn * 28 * a, 6, 28, 0] });
        if (d.fn === 'marcha') p = completa({ hip: [0, .885 + .015 * t, 0], leg: [6 + 84 * pos(sn), 3, 8 + 82 * pos(sn)], legR: [6 + 84 * pos(-sn), 3, 8 + 82 * pos(-sn)], arm: [-sn * 40, 7, 80, 0], armR: [sn * 40, 7, 80, 0] });
        if (d.fn === 'corda') { const j = pos(sn) * .085; ang = w - Math.PI / 2 + Math.PI; t = pos(sn); p = completa({ hip: [0, .875 + j, 0], f: [.07, .1 + j * 1.1, 0], fp: 18 + 14 * pos(sn), arm: [-6, 16, 62, -28] }); }
      } else { p = entre(this.A, this.B, t); if (d.alterna && F.n % 2) p = troca(p); if (d.bracoAlt) { const m = c => entre(this.A, this.B, c), par = F.n % 2; p = { ...m(0), arm: m(par ? 0 : t).arm, armR: m(par ? t : 0).armR }; } if (d.giro) ang = d.giro[0] + (d.giro[1] - d.giro[0]) * t; }
      if (this.espelho) p = troca(p); return { p, t, ang, F };
    }
    desenha(s = this.tempo) {
      const { p, t, ang, F } = this.pose(s), J = resolve(p); this.J = J; this.corpo.aplica(J, t); this.corpo.destaca(this.ex.m1, this.ex.m2 || [], t);
      if (this.ex.d.respira) this.corpo.barriga.scale.z = .05 + .045 * t; this.din.forEach(o => o.mv(J, t, ang));
      const c = this.ex.d.cam || [38, 10, .92, 0, 1.0, .75], az = (c[0] + this.az) * R, el = Math.max(-2, Math.min(80, c[1] + this.el0)) * R, tg = Math.tan(this.cam.fov * R / 2), dist = Math.max(c[4] / tg, c[5] / (tg * this.cam.aspect)) * 1.03, al = V(0, c[2], c[3]);
      this.cam.position.set(Math.sin(az) * Math.cos(el) * dist, al.y + Math.sin(el) * dist, al.z + Math.cos(az) * Math.cos(el) * dist); this.cam.lookAt(al);
      this.r.render(this.cena, this.cam); return F;
    }
    liga(cb) { if (this.rodando) return; this.rodando = true; let ant = performance.now(); const q = agora => { if (!this.rodando) return; const dt = Math.min(.5, (agora - ant) / 1000); ant = agora; if (this.el.offsetParent && this.w) { if (!this.pausado) this.tempo += dt * this.vel; const F = this.desenha(); cb && cb(F); } requestAnimationFrame(q); }; requestAnimationFrame(q); }
    para() { this.rodando = false; }
  }
  return { Palco, resolve, completa, L };
})();
if (typeof window !== 'undefined') window.Motor = Motor;
