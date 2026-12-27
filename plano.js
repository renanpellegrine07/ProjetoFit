/* Plano de 12 semanas e cardápio.
   Item: [exercício, séries, mín, máx, descanso(s), marca]  marca: p = prioridade (braço/antebraço), k = entra na versão curta */
const FASES = [
  { n: 'Aprender', de: 1, ate: 2, series: 'min2', sobra: 'sobrando 3 a 4', t: 'Duas séries de cada. O alvo é acertar o movimento e aparecer todo dia.' },
  { n: 'Construir', de: 3, ate: 6, series: 'base', sobra: 'sobrando 2', t: 'Séries completas. Bateu o topo das repetições em todas, sobe uma placa.' },
  { n: 'Semana leve', de: 7, ate: 7, series: 'leve', sobra: 'sobrando 4', t: 'Mesma carga, metade do esforço. O músculo cresce na recuperação.' },
  { n: 'Crescer', de: 8, ate: 11, series: 'mais', sobra: 'sobrando 1', t: 'Uma série extra para os braços e mais tempo nos exercícios de pegada, chegando perto do limite.' },
  { n: 'Medir', de: 12, ate: 12, series: 'leve', sobra: 'sobrando 4', t: 'Semana leve, novas medidas e fotos. Depois recomece da semana 3 com as cargas novas.' }
];
const fase = s => FASES.find(f => s >= f.de && s <= f.ate) || FASES[4];
const DIAS = {
  1: { n: 'Peito, costas e braços', c: 'Superior A', i: [['marcha', 1, 180, 0, 20, 'a'], ['supino', 3, 8, 12, 75, 'k'], ['remada', 3, 8, 12, 75, 'k'], ['voador', 3, 12, 15, 60], ['puxador', 3, 8, 12, 75], ['roscapolia', 3, 8, 12, 60, 'pk'], ['tripolia', 3, 10, 12, 60, 'pk'], ['roscapunho', 2, 15, 20, 45, 'p']] },
  2: { n: 'Pernas e abdômen', c: 'Inferior A', i: [['polichinelo', 1, 120, 0, 20, 'a'], ['goblet', 3, 8, 12, 90, 'k'], ['extensora', 3, 10, 15, 60, 'k'], ['stiff', 3, 8, 12, 75, 'k'], ['pant', 3, 12, 20, 45], ['abpolia', 3, 10, 15, 45, 'k'], ['prancha', 2, 30, 0, 40]] },
  3: { n: 'Fôlego e força de pegada', c: 'Resistência', i: [['caminhada', 1, 'cam', 0, 60, 'ak'], ['farmer', 3, 40, 0, 60, 'pk'], ['pendurar', 3, 20, 0, 60, 'pk'], ['rotacao', 2, 12, 15, 40, 'p'], ['deadbug', 2, 8, 12, 40], ['respiracao', 1, 300, 0, 0]] },
  4: { n: 'Ombros, costas e braços', c: 'Superior B', i: [['marcha', 1, 180, 0, 20, 'a'], ['desenv', 3, 8, 12, 75, 'k'], ['puxfechado', 3, 8, 12, 75, 'k'], ['lateral', 3, 12, 15, 45], ['pullover', 2, 12, 15, 60], ['martelo', 3, 8, 12, 60, 'pk'], ['frances', 3, 10, 12, 60, 'pk'], ['inversa', 2, 12, 15, 45, 'p']] },
  5: { n: 'Pernas, glúteo e abdômen', c: 'Inferior B', i: [['polichinelo', 1, 120, 0, 20, 'a'], ['bulgaro', 3, 8, 12, 60, 'k'], ['pelvica', 3, 10, 15, 60, 'k'], ['flexora', 3, 10, 15, 30, 'k'], ['coice', 2, 12, 15, 30], ['pant', 3, 12, 20, 45], ['joelhos', 3, 8, 12, 45, 'k'], ['lateralp', 2, 20, 0, 20]] },
  6: { n: 'Braços, antebraços e corda', c: 'Braços', i: [['corda', 'cor', 'cor', 0, 'cor', 'ak'], ['roscaalt', 3, 10, 12, 45, 'pk'], ['flexao', 3, 6, 15, 60, 'k'], ['crucinv', 2, 12, 15, 45], ['encolhe', 2, 12, 15, 45], ['roscapunho', 3, 15, 20, 45, 'pk'], ['extpunho', 2, 15, 20, 45, 'p']] },
  7: { n: 'Recuperação ativa', c: 'Leve', i: [['caminhada', 1, 1200, 0, 30, 'k'], ['gatovaca', 2, 8, 10, 20, 'k'], ['quadril', 2, 40, 0, 10], ['crianca', 2, 45, 0, 15, 'k'], ['respiracao', 1, 300, 0, 0, 'k']] }
};
function montaTreino(dia, sem, curto) {
  const f = fase(sem), out = [], ini = sem <= 2, cor = { min2: [6, 20, 40], base: [8, 30, 30], leve: [6, 30, 40], mais: [10, 40, 20] }[f.series];
  for (const [id0, s0, a0, b, d0, m = ''] of DIAS[dia].i) {
    if (curto && !m.includes('k')) continue;
    let id = id0, s = s0, a = a0, d = d0; const e0 = EXM[id];
    if (id === 'bulgaro' && ini) id = 'afundo';
    if (s === 'cor') { [s, a, d] = cor; if (curto) s = 5; }
    else if (e0.tp !== 'seg' || !m.includes('a')) { if (dia !== 7 && s > 1) { if (curto || f.series === 'min2' || f.series === 'leve') s = 2; else if (f.series === 'mais' && m.includes('p') && e0.g === 'Braços') s++; } }
    if (a === 'cam') a = curto ? 600 : { min2: 900, base: 1200, leve: 900, mais: 1500 }[f.series];
    else if (e0.tp === 'seg' && ['prancha', 'lateralp', 'pendurar', 'farmer'].includes(id)) a = Math.round(a * { min2: .75, base: 1, leve: 1, mais: 1.5 }[f.series] / 5) * 5;
    if (curto && id === 'respiracao') a = 180; if (curto && dia === 7 && id === 'caminhada') a = 600;
    out.push({ id, s, a, b, d: curto ? Math.min(d, 60) : d, p: m.includes('p'), seg: e0.tp === 'seg' });
  }
  return out;
}
/* segundos previstos no ritmo real da animação, lados contados duas vezes, 45 s para trocar de exercício */
const cicloDe = e => (e.d.tempo || [1, .5, 2, .5]).reduce((a, b) => a + b, 0);
const duracao = it => it.reduce((t, x) => { const e = EXM[x.id], l = e.lado ? 2 : 1; return t + x.s * ((x.seg ? x.a : (x.a + x.b) / 2 * cicloDe(e)) * l + x.d) + 45; }, 0);
/* Cargas sugeridas, em kg: [começo, alvo na semana 11]. Estimativa para homem de 73 kg iniciante. Halteres: por halter. */
const CARGA = { supino: [20, 35], voador: [15, 25], puxador: [25, 40], puxfechado: [25, 40], remada: [20, 35], pullover: [10, 20], roscapolia: [10, 20], inversa: [5, 10], tripolia: [10, 20], abpolia: [15, 25], extensora: [15, 30], flexora: [5, 15], coice: [5, 10], desenv: [5, 9], lateral: [3, 6], crucinv: [2, 5], encolhe: [10, 16], roscaalt: [5, 9], martelo: [6, 10], frances: [6, 12], roscapunho: [4, 8], extpunho: [2, 4], rotacao: [2, 4], farmer: [12, 20], goblet: [10, 20], afundo: [4, 8], bulgaro: [5, 10], stiff: [8, 16], pelvica: [10, 20], pant: [8, 16] };
const MUSC = { peito: 'Peito', costas: 'Costas', trapezio: 'Trapézio', ombro: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps', antebraco: 'Antebraço', quadriceps: 'Quadríceps', posterior: 'Posterior de coxa', gluteo: 'Glúteo', panturrilha: 'Panturrilha', abdomen: 'Abdômen', lombar: 'Lombar', respira: 'Diafragma' };
/* principal vale 1 série, auxiliar vale meia */
function volume(sem) { const v = {}; for (let d = 1; d <= 6; d++) for (const x of montaTreino(d, sem)) { const e = EXM[x.id]; if (e.g === 'Fôlego' || e.g === 'Recuperação') continue; e.m1.forEach(m => v[m] = (v[m] || 0) + x.s); (e.m2 || []).forEach(m => v[m] = (v[m] || 0) + x.s / 2); } return v; }

/* ---- Comida: kcal e proteína por 100 g, valores aproximados da TACO e do USDA ---- */
const ALI = { ovo: ['Ovo', 146, 13.3], pao: ['Pão francês', 300, 8], paoint: ['Pão integral', 253, 9.4], banana: ['Banana', 98, 1.3], leite: ['Leite integral', 61, 3.2], cuscuz: ['Cuscuz de milho', 113, 2.2], tapioca: ['Goma de tapioca', 240, 0], queijo: ['Queijo minas', 264, 17.4], ricota: ['Ricota', 140, 12.6], mamao: ['Mamão', 40, .5], aveia: ['Aveia em flocos', 394, 13.9], iogurte: ['Iogurte natural', 51, 4.1], amendoim: ['Pasta de amendoim', 590, 25], castanha: ['Castanha de caju', 570, 18.5], arroz: ['Arroz cozido', 128, 2.5], feijao: ['Feijão cozido', 76, 4.8], lentilha: ['Lentilha cozida', 93, 6.3], graobico: ['Grão-de-bico cozido', 164, 8.9], frango: ['Peito de frango grelhado', 159, 32], sobrecoxa: ['Sobrecoxa assada sem pele', 233, 29.2], patinho: ['Patinho grelhado', 219, 35.9], musculo: ['Carne de panela (músculo)', 194, 31.2], lombo: ['Lombo suíno assado', 210, 35.7], moida: ['Carne moída refogada', 212, 26.7], macarrao: ['Macarrão cozido', 158, 5.8], salada: ['Salada e legumes', 20, 1.2], azeite: ['Azeite', 884, 0], batata: ['Batata-doce cozida', 77, .6], batatai: ['Batata cozida', 52, 1.2], mandioca: ['Mandioca cozida', 125, .6], tilapia: ['Tilápia grelhada', 128, 26], atum: ['Atum em lata, escorrido', 166, 26.2], maca: ['Maçã', 56, .3], laranja: ['Laranja', 37, 1], whey: ['Whey protein', 400, 80] };
/* A posição de cada refeição e de cada opção é usada nos dados salvos: só acrescente no fim. */
const REF = [
  { n: 'Café da manhã', o: [
    ['Ovos, pão e café com leite', [['ovo', 150, '3 ovos'], ['pao', 50, '1 pão'], ['banana', 90, '1 banana'], ['leite', 150, 'meio copo grande']]],
    ['Cuscuz com ovo e queijo', [['cuscuz', 200, '1 prato raso'], ['ovo', 100, '2 ovos'], ['queijo', 30, '1 fatia'], ['mamao', 150, '1 fatia']]],
    ['Mingau de aveia e ovos', [['aveia', 45, '4 colheres de sopa'], ['leite', 200, '1 copo'], ['banana', 90, '1 banana'], ['ovo', 100, '2 ovos cozidos']]],
    ['Tapioca com ovo e queijo', [['tapioca', 80, '4 colheres de sopa'], ['ovo', 100, '2 ovos'], ['queijo', 40, '1 fatia grossa'], ['mamao', 150, '1 fatia']]],
    ['Pão integral, ricota e ovos', [['paoint', 75, '3 fatias'], ['ricota', 60, '2 fatias'], ['ovo', 100, '2 ovos'], ['laranja', 150, '1 laranja']]],
    ['Vitamina para levar', [['leite', 300, '1 copo grande'], ['aveia', 30, '3 colheres de sopa'], ['banana', 90, '1 banana'], ['amendoim', 15, '1 colher de sopa'], ['ovo', 50, '1 ovo cozido']]]] },
  { n: 'Almoço', o: [
    ['Arroz, feijão e frango', [['arroz', 150, '6 colheres de sopa'], ['feijao', 140, '1 concha cheia'], ['frango', 130, '1 filé médio'], ['salada', 120, 'metade do prato'], ['azeite', 5, '1 colher de chá']]],
    ['Arroz, feijão e patinho', [['arroz', 150, '6 colheres de sopa'], ['feijao', 140, '1 concha cheia'], ['patinho', 120, '1 bife médio'], ['salada', 120, 'metade do prato']]],
    ['Macarrão com carne moída', [['macarrao', 200, '1 prato'], ['moida', 110, '4 colheres de sopa'], ['salada', 120, 'metade do prato']]],
    ['Carne de panela com batata', [['musculo', 130, '4 pedaços'], ['batatai', 200, '2 médias'], ['arroz', 100, '4 colheres de sopa'], ['feijao', 100, '1 concha'], ['salada', 120, 'metade do prato']]],
    ['Lombo suíno, arroz e feijão', [['lombo', 120, '2 fatias'], ['arroz', 150, '6 colheres de sopa'], ['feijao', 120, '1 concha'], ['salada', 120, 'metade do prato']]],
    ['Sobrecoxa com lentilha', [['sobrecoxa', 110, '1 grande'], ['arroz', 140, '5 colheres de sopa'], ['lentilha', 140, '1 concha cheia'], ['salada', 120, 'metade do prato']]],
    ['Salada de atum e grão-de-bico', [['atum', 120, '1 lata'], ['graobico', 130, '5 colheres de sopa'], ['salada', 150, '1 prato'], ['azeite', 8, '1 colher de sobremesa'], ['laranja', 150, '1 laranja']]]] },
  { n: 'Antes do treino', o: [
    ['Iogurte, aveia e banana', [['iogurte', 200, '1 copo'], ['aveia', 30, '3 colheres de sopa'], ['banana', 90, '1 banana']]],
    ['Pão com queijo e fruta', [['pao', 50, '1 pão'], ['queijo', 40, '1 fatia grossa'], ['laranja', 150, '1 laranja']]],
    ['Batata-doce com ovos', [['batata', 200, '1 média'], ['ovo', 100, '2 ovos cozidos']]],
    ['Tapioca com banana e amendoim', [['tapioca', 60, '3 colheres de sopa'], ['banana', 90, '1 banana'], ['amendoim', 10, '2 colheres de chá']]],
    ['Cuscuz com ovos', [['cuscuz', 150, '1 fatia grande'], ['ovo', 100, '2 ovos']]],
    ['Vitamina de banana com aveia', [['leite', 250, '1 copo cheio'], ['banana', 90, '1 banana'], ['aveia', 15, '1 colher de sopa']]]] },
  { n: 'Jantar, depois do treino', o: [
    ['Arroz, feijão e tilápia', [['arroz', 130, '5 colheres de sopa'], ['feijao', 100, '1 concha'], ['tilapia', 150, '1 filé grande'], ['salada', 120, 'metade do prato'], ['azeite', 5, '1 colher de chá']]],
    ['Mandioca com patinho', [['mandioca', 180, '2 pedaços médios'], ['patinho', 120, '1 bife médio'], ['salada', 120, 'metade do prato']]],
    ['Omelete com pão', [['ovo', 200, '4 ovos'], ['pao', 75, '1 pão e meio'], ['salada', 120, 'metade do prato']]],
    ['Escondidinho de frango', [['batata', 250, 'purê de 1 grande'], ['frango', 130, 'desfiado'], ['salada', 120, 'metade do prato'], ['azeite', 8, '1 colher de sobremesa']]],
    ['Sopa de carne com legumes', [['musculo', 130, 'em cubos'], ['batatai', 150, '1 média'], ['mandioca', 80, '1 pedaço'], ['salada', 150, 'cenoura, chuchu, couve'], ['pao', 25, 'meio pão']]],
    ['Macarrão com atum', [['macarrao', 180, '1 prato raso'], ['atum', 120, '1 lata'], ['salada', 120, 'tomate e folhas']]],
    ['Hambúrguer caseiro', [['moida', 120, '1 disco'], ['pao', 50, '1 pão'], ['queijo', 30, '1 fatia'], ['salada', 120, 'alface e tomate']]]] },
  { n: 'Ceia', o: [
    ['Iogurte com aveia e maçã', [['iogurte', 150, '1 pote'], ['aveia', 10, '1 colher de sopa'], ['maca', 130, '1 maçã']]],
    ['Leite com banana', [['leite', 200, '1 copo'], ['banana', 90, '1 banana']]],
    ['Leite com whey', [['whey', 30, '1 medida'], ['leite', 100, 'meio copo']]],
    ['Ricota com mamão', [['ricota', 80, '3 fatias'], ['mamao', 150, '1 fatia']]],
    ['Ovos mexidos e fruta', [['ovo', 100, '2 ovos'], ['mamao', 100, 'meia fatia']]],
    ['Leite morno com aveia', [['leite', 200, '1 copo'], ['aveia', 15, '1 colher de sopa']]]] },
  { n: 'Lanche da manhã', o: [
    ['Sanduíche de queijo', [['paoint', 50, '2 fatias'], ['queijo', 30, '1 fatia']]],
    ['Iogurte, maçã e castanhas', [['iogurte', 200, '1 copo'], ['maca', 130, '1 maçã'], ['castanha', 10, '5 unidades']]],
    ['Ovos cozidos e laranja', [['ovo', 100, '2 ovos'], ['laranja', 150, '1 laranja']]],
    ['Banana com pasta de amendoim', [['banana', 90, '1 banana'], ['amendoim', 20, '1 colher cheia']]],
    ['Whey com fruta', [['whey', 30, '1 medida em água'], ['maca', 130, '1 maçã']]],
    ['Castanhas com mamão', [['castanha', 25, '12 unidades'], ['mamao', 150, '1 fatia']]]] }
];
const ORDEM = [0, 5, 1, 2, 3, 4]; // ordem do dia
/* cardápio inicial: linha = segunda a domingo, coluna = posição da refeição em REF */
const MENU = [[1,6,3,1,0,2],[5,1,5,0,1,1],[0,3,1,4,5,5],[3,5,0,3,4,4],[4,0,2,2,2,0],[2,4,4,5,3,3],[1,2,3,6,0,2]];
const somaRef = ing => ing.reduce((t, [a, g]) => [t[0] + ALI[a][1] * g / 100, t[1] + ALI[a][2] * g / 100], [0, 0]);
/* Mifflin-St Jeor x 1,55 (treino diário), 8% abaixo para reduzir a barriga. Água: 35 ml por kg mais 400 ml do treino. */
const metas = c => { const b = 10 * c.peso + 6.25 * c.altura - 5 * c.idade + 5; return { kcal: Math.round(b * 1.55 * .92 / 50) * 50, prot: Math.round(c.peso * 1.8 / 5) * 5, agua: Math.round(c.peso * 35 / 100) * 100 + 400 }; };
/* ---- Horários, em minutos desde a meia-noite. d: 1 = segunda ... 7 = domingo ---- */
const minDe = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const acordaDe = (c, d) => minDe(d >= 6 ? c.acordaF : c.acorda);
/* noite do dia d: 8 horas antes de acordar no dia seguinte */
const dormeDe = (c, d) => acordaDe(c, d % 7 + 1) - 480 + 1440;
function planoAgua(c, d, meta) {
  const a = acordaDe(c, d), t = minDe(c.treino), fim = dormeDe(c, d) - 90, q = v => Math.round(v / 15) * 15, tarde = t - 30 - a >= 300, l = [[a, 400, 'Ao acordar']];
  const de = tarde ? a : t + 105, ate = tarde ? t - 30 : fim; [400, 400, 300, 400].forEach((m, i) => l.push([q(de + (ate - de) * (i + 1) / 5), m, tarde && i === 2 ? 'Antes do almoço' : i === 0 && tarde ? 'Início da manhã' : i === 1 && tarde ? 'Meio da manhã' : i === 3 && tarde ? 'Depois do almoço' : 'Durante o dia']));
  l.push([Math.max(a + 10, t - 30), 300, 'Antes do treino'], [t, 500, 'Durante o treino, em goles'], [Math.min(fim, t + 105), 300, 'Depois do treino']);
  const r = l.map(([h, m, n]) => ({ h, ml: Math.round(m * meta / 3000 / 50) * 50, n })).sort((x, y) => x.h - y.h), dif = meta - r.reduce((s, x) => s + x.ml, 0); r.find(x => x.h === t).ml += dif; return r;
}
const horaRef = (c, d) => { const a = acordaDe(c, d), t = minDe(c.treino), pre = Math.max(a + 30, t - 90), alm = Math.min(a + 450, pre - 150); return t - a < 420 ? { 0: a + 20, 5: a + 240, 1: a + 450, 2: pre, 3: dormeDe(c, d) - 150, 4: dormeDe(c, d) - 75 } : { 0: a + 20, 5: a + 240, 1: alm, 2: pre, 3: Math.min(t + 90, dormeDe(c, d) - 120), 4: dormeDe(c, d) - 75 }; };
/* ---- Suplementos: v = vale | depende | dispense ---- */
const SUPL = [
  { n: 'Creatina monohidratada', v: 'vale', d: '3 a 5 g por dia, todos os dias', q: 'Qualquer horário, com água ou na refeição. Não precisa de fase de saturação nem de pausa.', t: 'É o suplemento com mais prova de resultado para força e massa. O peso pode subir 1 a 2 kg nas primeiras semanas: é água dentro do músculo, não gordura.' },
  { n: 'Whey protein', v: 'vale', d: '1 medida, cerca de 25 g de proteína', q: 'Nos dias em que a comida não fechar a meta. Prático no lanche da manhã ou logo depois do treino.', t: 'É comida em pó, não um acelerador. Se o cardápio do dia já bate a proteína, uma medida extra não acrescenta músculo. Com intolerância à lactose, escolha o isolado.' },
  { n: 'Vitamina D, ferro e B12', v: 'depende', d: 'Só com exame e receita', q: 'Conforme o médico definir.', t: 'Falta dessas vitaminas dá cansaço e atrapalha o treino. Sem falta comprovada, tomar não ajuda, e ferro em excesso faz mal.' },
  { n: 'Beta-alanina', v: 'depende', d: '3 a 6 g por dia, dividida', q: 'Deixe para depois da semana 12.', t: 'Ajuda pouco, em esforços de 1 a 4 minutos, como a corda. Pode dar formigamento na pele, sem perigo.' },
  { n: 'Ômega 3', v: 'depende', d: 'Peixe 2 vezes por semana já resolve', q: 'Se não come peixe, converse sobre a dose com um nutricionista.', t: 'Bom para a saúde em geral. Efeito em ganho de músculo é pequeno ou nenhum.' },
  { n: 'BCAA', v: 'dispense', d: 'Não compre', q: 'O dinheiro rende mais em ovos, frango ou whey.', t: 'São 3 dos aminoácidos que já vêm na carne, no ovo e no whey. Com proteína suficiente no dia, não gera músculo extra.' },
  { n: 'Glutamina', v: 'dispense', d: 'Não compre', q: 'O corpo produz e a comida fornece.', t: 'Não aumenta massa em pessoas saudáveis que treinam.' },
  { n: 'Hipercalórico', v: 'dispense', d: 'Evite', q: 'Seu objetivo inclui perder barriga.', t: 'É quase todo açúcar e maltodextrina. Uma vitamina de leite, banana e aveia faz o mesmo papel, mais barata.' },
  { n: 'Pré-treino e cafeína', v: 'dispense', d: 'Evite à tarde', q: 'Seu treino termina poucas horas antes de dormir.', t: 'A cafeína dá energia na hora, mas fica muitas horas no corpo e piora o sono, que é seu maior problema hoje. Café só de manhã.' },
  { n: 'Termogênicos e “testo boosters”', v: 'dispense', d: 'Evite', q: 'Nenhum horário.', t: 'Prometem muito, têm pouca prova e podem acelerar o coração ou trazer substância não declarada.' }
];
if (typeof window !== 'undefined') Object.assign(window, { FASES, fase, DIAS, montaTreino, duracao, cicloDe, CARGA, MUSC, volume, ALI, REF, ORDEM, MENU, somaRef, metas, minDe, acordaDe, dormeDe, planoAgua, horaRef, SUPL });
