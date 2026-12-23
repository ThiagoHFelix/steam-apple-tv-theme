// Vitral: tela inicial nova do Big Picture (arte em tela cheia, menu no topo e música).
// As opções do tema ligam e desligam cada parte pelas variáveis --vitral-bp-novo e --vitral-bp-musica.
// Aqui só há endereços: as imagens e os trechos de música vêm dos sites oficiais e não ficam no tema.
// As outras telas estão em bigpicture-console.js e o menu do botão Steam em bigpicture-lateral.js.
import { iniciarConsole } from './bigpicture-console.js';
import { criarLateral, janelaDe } from './bigpicture-lateral.js';

const PAPEIS = {
  2357570: 'https://image.api.playstation.com/vulcan/ap/rnd/202611/0623/b1deeb11427b966da22660101c7ea40219ce43d1116ba490.png', // Overwatch
  2075800: 'https://image.api.playstation.com/vulcan/ap/rnd/202608/2110/c2e9febcce23946964e1f591a140c8ba8bfec32d67e12562.png', // Star Wars
  2679460: 'https://image.api.playstation.com/vulcan/ap/rnd/202404/2608/95ff49123518e4349063340818ec29011fa4b13a166f04d5.png', // Metaphor: ReFantazio
  1184370: 'https://image.api.playstation.com/vulcan/ap/rnd/202108/0418/dHO3ge5J3HI5mJ5YMuoyWurg.jpg', // Pathfinder: Wrath of the Righteous
  323190: 'https://image.api.playstation.com/vulcan/img/rnd/202107/1311/QYmKLq0XVd0S7SNec0wf8JWb.jpg', // Frostpunk
  2246340: 'https://image.api.playstation.com/vulcan/ap/rnd/202607/1001/f222fee09e75a3bfb43a99724353c0a4e515d28bb89543c8.png', // Monster Hunter Wilds
  291650: 'https://images.launchbox-app.com/2051edbe-2bb3-4708-8ffa-f86fd832d283.jpg', // Pillars of Eternity
  1091500: 'https://w.wallhaven.cc/full/kw/wallhaven-kw5x77.jpg', // Cyberpunk 2077
  3098890: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3098890/ss_a019ceb3ad33d716c7ad55a070a0f5cbeb26c08d.jpg', // World Crafter TD
  4078430: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4078430/39f75ae27f9b1a9c8d2d6ed93c672e88dac75943/ss_39f75ae27f9b1a9c8d2d6ed93c672e88dac75943.jpg', // Star Wars: Galactic Racer
};
const MUSICAS = {
  2357570: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b6/94/97/b694974d-fb6a-7d85-dba7-a30c84dd5a6e/mzaf_12748562435825807030.plus.aac.p.m4a', // Overwatch
  2075800: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/f3/fc/cb/f3fccbc3-47c7-1fba-5bcd-192001ed19b6/mzaf_11721917527589936716.plus.aac.p.m4a', // Star Wars
  2679460: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/89/3b/5e/893b5e78-c52f-17f9-6df4-f15e33101f68/mzaf_6918099407586689912.plus.aac.p.m4a', // Metaphor: ReFantazio
  1184370: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/33/22/bb/3322bb5f-3f66-2734-420a-114583c6cc26/mzaf_17861358045331773549.plus.aac.p.m4a', // Pathfinder: Wrath of the Righteous
  291650: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/d7/d4/f8/d7d4f8ea-ec0b-da3b-5565-cb5ad20507e3/mzaf_17869071973792486353.plus.aac.p.m4a', // Pillars of Eternity
  1091500: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/14/db/59/14db595f-dc59-4438-b0a9-f0604856f98f/mzaf_16728670824941862968.plus.aac.p.m4a', // Cyberpunk 2077
  323190: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/93/22/f3/9322f362-258d-59ea-7c67-bd15680d8ba4/mzaf_7424721769508655703.plus.aac.p.m4a', // Frostpunk
  2246340: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3e/57/66/3e5766bf-8bc5-c1c9-02d4-b2aa0d274452/mzaf_15048895831822220983.plus.aac.p.m4a', // Monster Hunter Wilds
  4078430: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/9b/46/c9/9b46c98d-b053-0f5d-a38f-ba3bbf12f328/mzaf_18214734135925558064.plus.aac.p.m4a', // Star Wars: Galactic Racer
  2584270: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/a6/66/bb/a666bba9-5de3-06be-d22d-3aa692ada75b/mzaf_6629795515049727712.plus.aac.p.m4a', // Mortal Shell II (trilha do primeiro jogo)
};
const ICONES = {
  home: 'M12 2.5 2 11v10.5h7V15h6v6.5h7V11z',
  library: 'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',
  store: 'M2 3v9.5L12 22l10-10L12.500 3z',
};
const NOMES = { home: 'Início', library: 'Biblioteca', store: 'Loja' };
// Pela posição: ALTO é o botão de cima dos quatro (Y, Triângulo); LB/RB são L1/R1 e LT/RT são L2/R2
const BOTAO = { OK: 1, CANCELAR: 2, ALTO: 4, LB: 5, RB: 6, LT: 7, RT: 8, CIMA: 9, BAIXO: 10, ESQUERDA: 11, DIREITA: 12 };
const CDN = 'https://shared.akamai.steamstatic.com/store_item_assets/';

const pagina = document.documentElement;
const steam = () => { try { return window.opener ?? window; } catch { return window; } };
const ligada = (nome) => getComputedStyle(pagina).getPropertyValue(nome).trim() === '1';
let novo = false, comMusica = false;

/* ---------- Onde estamos ---------- */

function rota() {
  try {
    const j = steam().SteamUIStore.WindowStore.GamepadUIMainWindowInstance;
    return j.LocationPathName ?? j.Navigator?.LocationPathName ?? j.History?.location?.pathname ?? j.m_history?.location?.pathname ?? '';
  } catch { return ''; }
}
function secao() {
  const r = rota();
  if (r.startsWith('/library/home') || (!r && fila())) return 'home';
  if (/^\/library(\/(tab|collection)\b.*)?\/?$/.test(r)) return 'library';
  if (r.startsWith('/steamweb')) return 'store';
  return '';
}
const jogando = () => { try { return !!steam().SteamUIStore.MainRunningApp; } catch { return false; } };

// Fila de jogos recentes: bigpicture-novo.css marca a área com --vitral-fila
function fila() {
  for (const e of document.querySelectorAll('[role="listitem"][data-id]'))
    if (getComputedStyle(e).getPropertyValue('--vitral-fila').trim() === '1') return e;
  return null;
}
function area(item) {
  let e = item;
  while (e?.parentElement && getComputedStyle(e.parentElement).getPropertyValue('--vitral-inicio').trim() === '1') e = e.parentElement;
  return e;
}
const capaDe = (e) => { const c = e?.closest?.('[role="listitem"][data-id]'); return c && /^\d+$/.test(c.dataset.id) ? c : null; };
const fibra = (e) => e && e[Object.keys(e).find((k) => k.startsWith('__reactFiber$'))];

// Peça da navegação da Steam que cuida de um elemento
function noDe(e) {
  for (let f = fibra(e); f; f = f.return) if (f.memoizedProps?.node?.BTakeFocus) return f.memoizedProps.node;
  return null;
}
function selecionar(e) {
  try { return !!noDe(e)?.BTakeFocus(2); } catch (erro) { console.warn('Vitral: não deu para selecionar', erro); return false; }
}

/* ---------- Jogo selecionado ---------- */

// Com o mouse, a Steam tira a marca de seleção: aqui ela continua valendo até outra coisa ser escolhida
let selecionado = '', antesDoClique = '';
function verSelecao(base) {
  const foco = base.querySelector('[data-id].gpfocus, [data-id] .gpfocus')?.closest('[data-id]');
  if (noMenu || buscando) selecionado = '';
  else if (foco) selecionado = /^\d+$/.test(foco.dataset.id) ? foco.dataset.id : '';
  else if (document.querySelector('.gpfocus')) selecionado = '';
  for (const c of base.querySelectorAll('[data-id]')) c.toggleAttribute('data-vitral-escolhida', !!selecionado && c.dataset.id === selecionado);
}
addEventListener('pointerdown', (e) => {
  antesDoClique = selecionado;
  if (!novo) return;
  if (e.target.closest?.('#header, #vitral-menu')) selecionado = '';
  if (campo()?.parentElement.contains(e.target)) pediu = true;
  logo();
}, true);
// Mouse: o primeiro clique só seleciona, o segundo abre (o botão do controle chega aqui com detail 0)
addEventListener('click', (e) => {
  const capa = capaDe(e.target);
  if (!capa || !e.detail || !novo || secao() !== 'home' || capa.dataset.id === antesDoClique) return;
  segurar(e);
  if (noMenu) focarMenu(false);
  selecionado = capa.dataset.id;
  selecionar(capa.querySelector('.Focusable') ?? capa);
  atualizar();
}, true);

/* ---------- Busca: lupa no canto, campo no lugar do menu ---------- */

const campo = () => document.querySelector('#header input[type="search"]');
let pediu = false, buscando = false;
function verBusca() {
  const c = campo(), naBusca = rota().startsWith('/search');
  if (naBusca || !c || !(c === document.activeElement || c.classList.contains('gpfocus'))) pediu = false;
  buscando = novo && !!c && (naBusca || pediu);
  pagina.classList.toggle('vitral-busca', buscando);
}
addEventListener('input', (e) => { if (novo && e.target === campo()) { pediu = true; logo(); } }, true);

/* ---------- Primeira capa em pé, como as outras ---------- */

const ajustadas = new Map();
function ajustarFila(item) {
  let f = fibra(item);
  while (f && !(f.stateNode?.CellRenderer && f.stateNode?.GetCellColumnWidth)) f = f.return;
  const lista = f?.stateNode;
  if (!lista) return;
  if (!ajustadas.has(lista)) {
    for (const l of ajustadas.keys()) if (!l.m_refContainer?.current?.isConnected) ajustadas.delete(l);
    const medida = () => {
      const p = lista.props;
      if (!novo || p.nNumItems < 2) return 0;
      // Com um jogo aberto, a segunda posição é só um separador fininho: vale a medida da capa seguinte
      const m = Math.max(p.fnGetColumnWidth(1), p.nNumItems > 2 ? p.fnGetColumnWidth(2) : 0);
      return p.fnGetColumnWidth(0) > m * 1.5 ? m : 0;
    };
    // A Steam não deixa trocar as funções da fila, então a troca é no que ela desenha
    const desenhar = lista.render.bind(lista);
    lista.render = () => {
      const caixa = desenhar(), grade = caixa?.props?.children, m = medida();
      if (!m || !grade?.props) return caixa;
      const { columnWidth, cellRenderer } = grade.props;
      const props = {
        ...grade.props,
        columnWidth: (e) => (e.index === 0 ? m + lista.props.nItemMarginX : columnWidth(e)),
        cellRenderer: (e) => {
          const el = cellRenderer(e), capa = e.columnIndex === 0 && el?.props?.children;
          return capa?.props ? { ...el, props: { ...el.props, children: { ...capa, props: { ...capa.props, bFeatured: false, nWidth: m } } } } : el;
        },
      };
      return { ...caixa, props: { ...caixa.props, children: { ...grade, props } } };
    };
    ajustadas.set(lista, null);
  }
  refazer(lista);
}
function refazer(lista) {
  if (ajustadas.get(lista) === novo) return;
  ajustadas.set(lista, novo);
  lista.forceUpdate();
  lista.m_refGrid?.recomputeGridSize?.();
}

/* ---------- Arte em tela cheia ---------- */

const artes = new Map();
const jogo = (id) => { try { return steam().appStore.GetAppOverviewByAppID(+id); } catch { return null; } };
const daLoja = (id) => id > 0 && id < 2 ** 31;
// Vale o que está neste computador. Jogo de fora é um atalho para um programa daqui; sem resposta da Steam, nada é marcado
function instalado(id) {
  const j = jogo(id);
  if (!j) return null;
  return j.BIsShortcut?.() ? true : j.local_per_client_data?.installed ?? null;
}
function verInstalados() {
  for (const c of document.querySelectorAll('[role="listitem"][data-id]'))
    c.toggleAttribute('data-vitral-falta', novo && /^\d+$/.test(c.dataset.id) && instalado(c.dataset.id) === false);
}
const limpar = (t) => t.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f™®©]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// Jogo que não é da Steam: procura na loja um com o mesmo nome, para usar a arte e a música dele
const naLoja = new Map();
function lojaDe(id) {
  if (daLoja(id)) return Promise.resolve(String(id));
  if (!naLoja.has(id)) naLoja.set(id, procurarNaLoja(id).catch(() => { setTimeout(() => naLoja.delete(id), 6e4); return ''; }));
  return naLoja.get(id);
}
async function procurarNaLoja(id) {
  const nome = jogo(id)?.display_name;
  if (!nome) throw new Error('sem nome');
  const guarda = 'vitral-loja-' + limpar(nome);
  try { const g = localStorage.getItem(guarda); if (g) return g; } catch { /* sem memória */ }
  const pedido = { search_term: nome, max_results: 10, context: { language: 'english', country_code: 'US' }, data_request: {} };
  const r = await fetch('https://api.steampowered.com/IStoreQueryService/SearchSuggestions/v1/?input_json=' + encodeURIComponent(JSON.stringify(pedido)));
  const achado = (await r.json()).response.store_items?.find((i) => i.name && limpar(i.name) === limpar(nome));
  if (achado) try { localStorage.setItem(guarda, String(achado.appid)); } catch { /* sem memória */ }
  return achado ? String(achado.appid) : '';
}
// Jogo de fora que ainda não foi aberto não tem data, e a Steam o deixa no fim da fila do Início.
// Aqui ele entra com a data em que apareceu; depois de jogado, com a da última vez
let viuDeFora = -1e5;
function verDeFora() {
  // Percorre todos os jogos: de 2 em 2 segundos basta
  if (!novo || performance.now() - viuDeFora < 2000) return;
  viuDeFora = performance.now();
  const novos = [...(steam().appStore?.m_mapApps?.values() ?? [])].filter((a) => a?.BIsShortcut?.());
  for (const a of novos) {
    const guarda = 'vitral-visto-' + a.appid;
    let visto = a.rt_last_time_played || +localStorage.getItem(guarda);
    if (!visto) localStorage.setItem(guarda, visto = Math.floor(Date.now() / 1000));
    if (a.rt_last_time_locally_played >= visto) continue;
    if (a.BHasObservables?.()) { a.rt_last_time_locally_played = visto; continue; }
    // O nunca aberto não avisa a tela quando muda: a Steam, nesses casos, troca por uma cópia
    const copia = Object.assign(Object.create(Object.getPrototypeOf(a)), a);
    copia.rt_last_time_locally_played = visto;
    steam().appStore.m_mapApps.set(a.appid, copia);
  }
}

function carregar(url) {
  return new Promise((ok, falha) => {
    const i = new Image();
    i.referrerPolicy = 'no-referrer';
    i.onload = () => i.decode().then(() => ok(url), falha);
    i.onerror = falha;
    i.src = url;
  });
}
// Lista do melhor para o mais simples. "faixa": arte larga, mostrada inteira na largura da tela.
async function procurarArte(jogoId) {
  const id = await lojaDe(jogoId);
  const lista = [], larg = Math.min(3840, Math.ceil(innerWidth * devicePixelRatio));
  if (PAPEIS[id]) lista.push({ url: PAPEIS[id] + (PAPEIS[id].includes('playstation') ? `?w=${larg}` : '') });
  else if (daLoja(id)) {
    try {
      const pedido = { ids: [{ appid: +id }], context: { language: 'english', country_code: 'US' }, data_request: { include_assets: true, include_screenshots: true } };
      const r = await fetch('https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=' + encodeURIComponent(JSON.stringify(pedido)));
      const loja = (await r.json()).response.store_items?.[0], a = loja?.assets;
      if (a?.library_hero_2x) lista.push({ faixa: true, url: CDN + a.asset_url_format.replace('${FILENAME}', a.library_hero_2x) });
      const foto = loja?.screenshots?.all_ages_screenshots?.[0]?.filename;
      if (foto) lista.push({ url: CDN + foto });
    } catch { /* sem internet: fica a arte que a Steam já tem */ }
  }
  for (const arte of lista) {
    try { await carregar(arte.url); return arte; } catch { /* tenta a próxima */ }
  }
  return null;
}
function arteDe(id) {
  // Sem arte pode ser só falta de internet: tenta de novo depois de 1 minuto
  if (!artes.has(id)) artes.set(id, procurarArte(id).then((arte) => { if (!arte) setTimeout(() => artes.delete(id), 6e4); return arte; }));
  return artes.get(id);
}
let palco = null, naTela = '';
// Põe uma arte por cima da anterior, que some depois da troca
function camada(onde, arte, tempo = 700) {
  const d = document.createElement('div');
  d.className = 'vitral-arte' + (arte.faixa ? ' vitral-faixa' : '');
  for (const c of arte.faixa ? ['fundo', 'frente'] : ['frente']) {
    const i = new Image();
    i.className = c; i.alt = ''; i.referrerPolicy = 'no-referrer'; i.src = arte.url;
    d.append(i);
  }
  const antigas = [...onde.children];
  onde.append(d);
  d.getBoundingClientRect();
  d.classList.add('vitral-on');
  setTimeout(() => antigas.forEach((e) => e.remove()), tempo);
}
function mostrar(arte, id) {
  const chave = id + arte.url;
  if (!palco || naTela === chave) return;
  naTela = chave;
  camada(palco, arte);
}
async function trocarArte(id, item) {
  const nativa = [...(area(item)?.querySelectorAll('img') ?? [])].find((i) => /library_hero|customimages/i.test(i.src) && i.src.includes(id));
  const pronta = arteDe(id);
  // Enquanto a arte grande não chega, usa a que a Steam já tem no computador
  const rapida = await Promise.race([pronta, new Promise((ok) => setTimeout(ok, 350))]);
  if (id !== atual) return;
  if (rapida) return mostrar(rapida, id);
  if (nativa) mostrar({ faixa: true, url: nativa.src }, id);
  const arte = await pronta;
  if (arte && id === atual) mostrar(arte, id);
}
// Deixa prontas as artes dos vizinhos, para a troca ser imediata
async function adiantar(id) {
  await arteDe(id);
  if (id !== atual) return;
  const ids = [...document.querySelectorAll('[role="listitem"][data-id]')].map((e) => e.dataset.id), n = ids.indexOf(id);
  for (const v of [ids[n + 1], ids[n - 1]]) if (+v) arteDe(v);
}

/* ---------- Música ---------- */

/* Música padrão, para jogo sem trilha: ambiente calmo feito aqui mesmo, sem arquivo.
   Gera duas voltas de 32 s e guarda a segunda, que já traz o eco da anterior: assim ela emenda sem corte. */
const VOLTA=32,HZ=24000;
async function criarPadrao(){
  const c=new OfflineAudioContext(2,VOLTA*2*HZ,HZ),geral=c.createGain(),eco=c.createConvolver(),molhado=c.createGain();
  const ir=c.createBuffer(2,HZ*5,HZ);let n=7;const acaso=()=>(n=n*16807%2147483647)/1073741823.5-1;
  for(let k=0;k<2;k++){const d=ir.getChannelData(k);let f=0;for(let x=0;x<d.length;x++){const t=x/d.length;f+=(acaso()-f)*(.45-.38*t);d[x]=f*(1-t)**2.6}}
  eco.buffer=ir;geral.gain.value=.55;molhado.gain.value=.9;geral.connect(c.destination);const semGrave=c.createBiquadFilter();semGrave.type='highpass';semGrave.frequency.value=260;geral.connect(semGrave);semGrave.connect(eco);eco.connect(molhado);molhado.connect(c.destination);
  const nota=(midi,t,dur,vol,tipo,corte,lado,ataque)=>{const f=440*2**((midi-69)/12);
    const g=c.createGain(),lp=c.createBiquadFilter(),p=c.createStereoPanner();lp.type='lowpass';lp.frequency.value=corte;p.pan.value=lado;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+ataque);g.gain.setTargetAtTime(0,t+Math.max(ataque,dur-3),ataque>1?1.1:.7);
    for(const d of ataque>1?[-5,5]:[0]){const o=c.createOscillator();o.type=tipo;o.frequency.value=f;o.detune.value=d;o.connect(lp);o.start(t);o.stop(t+dur+4)}
    lp.connect(g);g.connect(p);p.connect(geral)};
  // Ré maior com nona, Si menor com sétima, Sol maior com sétima, Lá suspenso
  const acordes=[[38,57,61,64,66],[35,57,61,62,66],[31,57,59,62,66],[33,57,59,62,64]],sinos=[[78,81],[76,85],[78,74],[76,81]];
  for(let v=0;v<2;v++)acordes.forEach((a,i)=>{const t=v*VOLTA+i*8;
    a.forEach((m,k)=>nota(m,t,9.5,k?.07:.2,k?'sawtooth':'sine',k?620:300,k?(k-2.5)*.3:0,2.8));
    sinos[i].forEach((m,k)=>nota(m,t+2.5+k*3,3.2,.075,'sine',3000,k?.45:-.45,.03))});
  const b=await c.startRendering(),q=VOLTA*HZ,L=b.getChannelData(0).subarray(q),D=b.getChannelData(1).subarray(q);
  let pico=0;for(let x=0;x<q;x++)pico=Math.max(pico,Math.abs(L[x]),Math.abs(D[x]));
  const w=new DataView(new ArrayBuffer(44+q*4)),txt=(o,t)=>[...t].forEach((l,x)=>w.setUint8(o+x,l.charCodeAt()));
  txt(0,'RIFF');w.setUint32(4,36+q*4,true);txt(8,'WAVEfmt ');w.setUint32(16,16,true);w.setUint16(20,1,true);w.setUint16(22,2,true);w.setUint32(24,HZ,true);w.setUint32(28,HZ*4,true);w.setUint16(32,4,true);w.setUint16(34,16,true);txt(36,'data');w.setUint32(40,q*4,true);
  for(let x=0;x<q;x++){w.setInt16(44+x*4,L[x]/pico*26000,true);w.setInt16(46+x*4,D[x]/pico*26000,true)}
  return URL.createObjectURL(new Blob([w],{type:'audio/wav'}))}
let padrao;
const pegarPadrao = () => (padrao ??= criarPadrao().catch((e) => { padrao = null; throw e; }));
const som = new Audio();
let espera, rampa, tocando = null, pedido = 0;

function volume(alvo, fim) {
  clearInterval(rampa);
  rampa = setInterval(() => {
    const v = som.volume + Math.sign(alvo - som.volume) * 0.004;
    if (Math.abs(v - alvo) < 0.0041) { som.volume = alvo; clearInterval(rampa); fim?.(); }
    else som.volume = Math.max(0, Math.min(1, v));
  }, 40);
}
function parar() {
  pedido++;
  clearTimeout(espera);
  tocando = null;
  volume(0, () => som.pause());
}
// Só aceita álbum que tenha o nome do jogo e seja trilha sonora; na dúvida, fica a música padrão
async function procurarMusica(id) {
  const loja = await lojaDe(id);
  if (MUSICAS[loja]) return MUSICAS[loja];
  const nome = jogo(id)?.display_name;
  if (!nome) return null;
  const guarda = 'vitral-musica-' + id;
  try { const g = localStorage.getItem(guarda); if (g !== null) return g || null; } catch { /* sem memória */ }
  const r = await fetch('https://itunes.apple.com/search?entity=song&limit=25&term=' + encodeURIComponent(nome + ' soundtrack'));
  const alvo = ` ${limpar(nome)} `;
  const achada = (await r.json()).results?.find((m) => {
    const album = ` ${limpar(m.collectionName ?? '')} `;
    return m.previewUrl && album.startsWith(alvo) && / (soundtrack|score|ost) /.test(album);
  });
  try { localStorage.setItem(guarda, achada?.previewUrl ?? ''); } catch { /* sem memória */ }
  return achada?.previewUrl ?? null;
}
// O vídeo de abertura da Steam fica por cima da tela inicial: a música só é liberada
// depois que alguma capa passa 1,5 s seguidos realmente à vista
let abriu = false, vistaDesde = 0;
function conferirAbertura() {
  if (abriu || telas.ocupado()) return;
  const aVista = !document.hidden && [...document.querySelectorAll('[role="listitem"][data-id]')].some((c) => {
    const q = c.getBoundingClientRect();
    return q.width && c.contains(document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2));
  });
  if (!aVista) { vistaDesde = 0; return; }
  vistaDesde ||= performance.now();
  if (performance.now() - vistaDesde >= 1500) abriu = true;
  else setTimeout(logo, 400);
}
const podeTocar = () => abriu && novo && comMusica && !telas.ocupado() && selecionado && !document.hidden && document.hasFocus() && !jogando() && secao() === 'home';
// Começa depois de 0,9 s parado no jogo; a do jogo dura 15 s, a padrão continua baixinho
function tocar() {
  if (!podeTocar()) { if (tocando || espera) parar(); espera = 0; return; }
  parar();
  const meu = pedido, id = selecionado;
  espera = setTimeout(async () => {
    const url = await procurarMusica(id).catch(() => null);
    if (meu === pedido) iniciar(url, meu);
  }, 900);
}
async function iniciar(url, meu) {
  try {
    const fonte = url ?? await pegarPadrao();
    if (meu !== pedido) return;
    clearInterval(rampa);
    som.src = fonte; som.loop = !url; som.volume = 0; tocando = url ?? 'padrao';
    await som.play();
    if (meu !== pedido) return;
    volume(url ? 0.1 : 0.06);
    if (url) espera = setTimeout(() => volume(0, () => som.pause()), 15000);
  } catch (e) {
    if (meu !== pedido) return;
    tocando = null;
    if (e.name === 'NotAllowedError') addEventListener('pointerdown', tocar, { once: true });
    else if (url) iniciar(null, meu);
  }
}

/* ---------- Menu do topo ---------- */

let menu = null, noMenu = false, escolhido = 0, chaves = [];

// Vai pela navegação da própria Steam, com os mesmos caminhos do menu lateral
// (os itens dele só existem na página enquanto está aberto)
const TEXTOS = { home: '#MainTabsHome', library: '#MainTabsLibrary', store: '#MainTabsStore' };
function nomeNaSteam(chave) {
  try {
    const n = steam().LocalizationManager.LocalizeString(TEXTOS[chave]);
    return n && !n.startsWith('#') ? n : '';
  } catch { return ''; }
}
function irPara(chave) {
  const j = steam().SteamUIStore.WindowStore.GamepadUIMainWindowInstance;
  if (chave === 'home') return j.Navigate('/library/home');
  if (chave === 'library') return j.Navigate('/library');
  let url;
  try { url = j.MenuStore.MainMenuStore.GetStoreURL(); } catch { /* usa o endereço comum */ }
  j.Navigate('/steamweb', false, false, { url: url || 'https://store.steampowered.com/' });
}
// Ao trocar de tela, a Steam deixa a seleção na busca do cabeçalho, porque o conteúdo
// ainda não existe: assim que ele aparece, a seleção vai para lá
function noDoFoco() {
  for (let e = document.querySelector('.gpfocus') ; e; e = e.parentElement)
    if (e.__nav_tree) return e.__nav_tree.GetLastFocusedNode();
  return null;
}
const noCabecalho = (no) => { const q = no?.Element?.getBoundingClientRect(); return !!q && q.height > 0 && q.bottom <= 60; };
let vez = 0;
function selecionarConteudo(resta = 40, minha = ++vez) {
  if (minha !== vez || noMenu) return;
  try {
    let no = noDoFoco();
    if (noCabecalho(no)) for (; no?.Parent; no = no.Parent) {
      const alvo = no.Parent.m_rgChildren.find((c) => c !== no && c.Element?.getBoundingClientRect().height > innerHeight * 0.4);
      if (alvo?.BTakeFocus(2)) return;
    }
  } catch (e) { console.warn('Vitral: a seleção ficou no cabeçalho', e); return; }
  if (resta) setTimeout(selecionarConteudo, 60, resta - 1, minha);
}
function criarMenu() {
  menu = document.createElement('nav');
  menu.id = 'vitral-menu';
  menu.hidden = true;
  chaves = Object.keys(ICONES);
  for (const c of chaves) {
    const b = document.createElement('button');
    b.type = 'button'; b.tabIndex = -1; b.dataset.chave = c;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', ICONES[c]); s.append(p);
    b.append(s, NOMES[c]);
    b.addEventListener('mousedown', (e) => e.preventDefault());
    b.addEventListener('click', () => abrir(c));
    menu.append(b);
  }
  document.body.append(menu);
}
function abrir(chave) {
  focarMenu(false);
  if (secao() !== chave) try { irPara(chave); selecionarConteudo(); } catch (e) { console.warn('Vitral: não deu para trocar de tela', e); }
  setTimeout(atualizar, 60);
}
function focarMenu(sim) {
  noMenu = sim;
  pagina.classList.toggle('vitral-no-menu', sim);
  menu?.querySelectorAll('button').forEach((b, i) => b.classList.toggle('vitral-foco', sim && i === escolhido));
  logo();
}
function entrarNoMenu() {
  escolhido = Math.max(0, chaves.indexOf(secao()));
  focarMenu(true);
}
// Menu lateral, acesso rápido ou janela aberta por cima: os botões são deles
function coberto() {
  try {
    const j = steam().SteamUIStore.WindowStore.GamepadUIMainWindowInstance;
    return !!(j.MenuStore?.GetOpenSideMenu?.() || j.GetShowingGlobalModal?.());
  } catch { return false; }
}
let ultimaTroca = -1000;
function trocarTela(passo) {
  const i = chaves.indexOf(secao());
  if (i < 0 || performance.now() - ultimaTroca < 300) return;
  ultimaTroca = performance.now();
  abrir(chaves[(i + passo + chaves.length) % chaves.length]);
}
const voltarAosJogos = () => {
  const capas = [...document.querySelectorAll('[role="listitem"][data-id]')];
  const capa = capas.find((c) => c.dataset.id === atual) ?? capas[0];
  return !!capa && selecionar(capa.querySelector('.Focusable') ?? capa);
};
// A Loja é uma página à parte e fica com os botões: ali LB/RB vêm direto do controle
const SOLTOS = { 30: -1, 31: 1 };
let ouvinte = null;
try {
  ouvinte = (steam().SteamClient ?? window.SteamClient).Input.RegisterForControllerInputMessages((controle, b, apertou) => {
    if (apertou && SOLTOS[b] && novo && !document.hidden && secao() === 'store' && !jogando() && !coberto() && !telas.ocupado()) trocarTela(SOLTOS[b]);
  });
} catch (e) { console.warn('Vitral: LB/RB não vão funcionar dentro da Loja', e); }
addEventListener('pagehide', () => ouvinte?.unregister?.());

const menuVisivel = () => menu && !menu.hidden;
const segurar = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };

let repassando = false;
function botoesNovos(e, b) {
  const s = secao(), topo = e.target.closest?.('#header');
  if (!novo || !s || jogando() || coberto()) return false;
  if (b === BOTAO.LB || b === BOTAO.RB) { if (!e.detail.is_repeat) trocarTela(b === BOTAO.RB ? 1 : -1); return true; }
  // LB/RB agora trocam de tela, então as abas da Biblioteca ficam com LT/RT
  if (s === 'library' && (b === BOTAO.LT || b === BOTAO.RT)) {
    repassando = true;
    try { e.target.dispatchEvent(new CustomEvent(e.type, { bubbles: true, cancelable: true, detail: { ...e.detail, button: b - 2 } })); } finally { repassando = false; }
    return true;
  }
  if (topo && b === BOTAO.OK && e.target === campo()) { pediu = true; logo(); return false; }
  if (s !== 'home' || buscando) return false;
  if (topo && (b === BOTAO.ALTO || b === BOTAO.CANCELAR)) return voltarAosJogos();
  if (b === BOTAO.ALTO && campo()) { if (noMenu) focarMenu(false); return selecionar(campo()); }
  return false;
}
addEventListener('vgp_onbuttondown', (e) => {
  if (repassando) return;
  const b = e.detail?.button;
  if (telas.botao(e, b)) return segurar(e);
  vez++; // quem está no controle manda na seleção
  if (botoesNovos(e, b)) return segurar(e);
  if (noMenu) {
    if (!menuVisivel()) return focarMenu(false);
    if (b === BOTAO.ESQUERDA || b === BOTAO.DIREITA) {
      escolhido = Math.max(0, Math.min(chaves.length - 1, escolhido + (b === BOTAO.DIREITA ? 1 : -1)));
      focarMenu(true);
    } else if (b === BOTAO.OK) { if (!e.detail.is_repeat) abrir(chaves[escolhido]); }
    else if (b === BOTAO.BAIXO || b === BOTAO.CANCELAR) focarMenu(false);
    else { focarMenu(false); return; } // para cima e os outros botões seguem para a Steam
    segurar(e);
  } else if (b === BOTAO.BAIXO && novo && secao() === 'home' && e.target.closest?.('[role="listitem"][data-id]')) {
    segurar(e); // não há nada abaixo dos jogos
  } else if (b === BOTAO.CIMA && menuVisivel()) {
    if (e.target.closest?.('[role="listitem"][data-id]') && secao() === 'home') { entrarNoMenu(); segurar(e); return; }
    // Nas outras telas, entra no menu quando não há mais nada acima
    const antes = document.querySelector('.gpfocus'), y = antes?.getBoundingClientRect().top;
    if (secao() === 'library' && !e.detail.is_repeat) setTimeout(() => {
      const agora = document.querySelector('.gpfocus');
      if (agora === antes && agora && Math.abs(agora.getBoundingClientRect().top - y) < 1) entrarNoMenu();
    }, 120);
  }
}, true);

/* ---------- Telas de console e menu do botão Steam ---------- */

const instancia = () => steam().SteamUIStore.WindowStore.GamepadUIMainWindowInstance;
const verLateral = criarLateral({
  ligado: () => novo, instancia, selecionar, chamar: () => logo(),
  jogoAberto: () => { try { return steam().SteamUIStore.MainRunningApp; } catch { return null; } },
});
const telas = iniciarConsole({
  steam, BOTAO, rota, jogando, jogo, instalado, daLoja, lojaDe, fila, fibra, carregar, arteDe, camada, selecionar, segurar, coberto, ligada, janelaDe,
  logo: () => logo(),
});

/* ---------- Sem a barra de baixo ---------- */

// A própria Steam sabe esconder a barra e devolver o espaço às páginas: aqui só se pede isso a ela
let rodape = null, devolver = null;
function verBarra() {
  try {
    const r = steam().SteamUIStore.WindowStore.GamepadUIMainWindowInstance?.FooterStore;
    if (devolver && (!novo || r !== rodape)) { devolver(); devolver = null; }
    if (novo && r && !devolver) { rodape = r; devolver = r.HideFooter().unhide; }
    // A altura guardada continua a antiga depois que a barra some
    if (devolver && !document.getElementById('Footer') && r.m_flCurrentFooterHeight) r.m_flCurrentFooterHeight = 0;
  } catch (e) { if (!devolver) console.warn('Vitral: a barra de baixo não foi escondida', e); }
  pagina.classList.toggle('vitral-sem-barra', !!devolver);
}
addEventListener('pagehide', () => { devolver?.(); devolver = null; });

/* ---------- Tudo junto ---------- */

let atual = '';
function atualizar() {
  novo = ligada('--vitral-bp-novo');
  comMusica = ligada('--vitral-bp-musica');
  if (!menu?.isConnected) criarMenu();
  telas.antes(novo);
  try { verDeFora(); } catch (e) { console.warn('Vitral: os jogos de fora ficaram na ordem da Steam', e); }
  const s = secao(), item = fila();
  verBusca();
  verBarra();
  verLateral();
  menu.hidden = !novo || !s || buscando || jogando();
  if (menu.hidden && noMenu) focarMenu(false);
  for (const b of menu.children) {
    b.toggleAttribute('aria-current', b.dataset.chave === s);
    const nome = nomeNaSteam(b.dataset.chave);
    if (nome && b.lastChild.data !== nome) b.lastChild.data = nome;
  }
  if (item) try { ajustarFila(item); } catch (e) { console.warn('Vitral: a fila não foi ajustada', e); }
  else if (!novo) for (const l of ajustadas.keys()) if (l.m_refContainer?.current?.isConnected) refazer(l);
  if (!novo || !item) {
    palco?.remove(); palco = null; naTela = ''; atual = ''; selecionado = '';
    telas.depois(s);
    return tocarSeMudou();
  }
  const base = area(item);
  if (!palco || palco.parentElement !== base) {
    palco?.remove();
    palco = document.createElement('div');
    palco.id = 'vitral-palco';
    base.append(palco);
    naTela = '';
  }
  verSelecao(base);
  verInstalados();
  const id = selecionado || atual || item.dataset.id;
  if (/^\d+$/.test(id) && (id !== atual || !naTela)) { atual = id; trocarArte(id, item); adiantar(id); }
  telas.depois(s, base, atual);
  tocarSeMudou();
}
let estado = '';
function tocarSeMudou() {
  conferirAbertura();
  const e = podeTocar() ? selecionado : '';
  if (e !== estado) { estado = e; tocar(); }
}

let marcado = 0;
const logo = () => { marcado ||= setTimeout(() => { marcado = 0; atualizar(); }, 60); };
new MutationObserver((mudou) => {
  if (mudou.some((m) => m.target !== pagina && !m.target.closest?.('[id^="vitral-"]') && ![...m.addedNodes, ...m.removedNodes].some((n) => n.id?.startsWith?.('vitral-')))) logo();
}).observe(pagina, { childList: true, subtree: true, attributeFilter: ['class'] });
for (const e of ['focus', 'blur', 'visibilitychange', 'pagehide']) addEventListener(e, logo, true);
setInterval(logo, 1000);
atualizar();
