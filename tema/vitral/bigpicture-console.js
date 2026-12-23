// Vitral: Big Picture como um console. Zoom, informações do jogo no Início, página do jogo,
// abertura do jogo, Biblioteca, ajustes rápidos, troféus, descanso de tela e boas-vindas.
// bigpicture.js chama iniciarConsole() e passa o que já sabe fazer; os estilos estão em bigpicture-console.css.

const CDN = 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/';
const TRACOS = {
  copa: 'M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 4.5 3 5M17 6h3c0 3-1 4.5-3 5M12 15v4M8.500 20h7',
  cadeado: 'M7 11h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3',
  pronto: 'M5 12.500l4.500 4.500L19 7.500',
  baixar: 'M12 4v11M7 10.500l5 5 5-5M5 20h14',
  controle: 'M7 8h10a5 5 0 0 1 5 5c0 3-1 5-3 5s-2.500-3-4-3H9c-1.500 0-2 3-4 3s-3-2-3-5a5 5 0 0 1 5-5zM7 11v3M5.500 12.500h3M16.500 12.500h.1',
};
const pagina = document.documentElement;

export function el(tipo, classe, ...dentro) {
  const e = document.createElement(tipo);
  if (classe) e.className = classe;
  e.append(...dentro.filter((d) => d !== null && d !== undefined && d !== false));
  return e;
}
function traco(nome) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', TRACOS[nome]); s.append(p);
  return s;
}
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
const hora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const horas = (min) => (!(min > 0) ? '' : min < 60 ? `${min} min` : `${Math.round(min / 60)} h`);
export function ultimaVez(segundos, agora = new Date()) {
  if (!segundos) return '';
  const d = new Date(segundos * 1000), dia = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const dias = Math.round((dia(agora) - dia(d)) / 864e5);
  if (dias <= 0) return 'Hoje';
  if (dias === 1) return 'Ontem';
  if (dias < 7) return maiuscula(d.toLocaleDateString('pt-BR', { weekday: 'long' }));
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', ...(d.getFullYear() === agora.getFullYear() ? {} : { year: 'numeric' }) });
}
export const metal = (pct) => (pct <= 10 ? 'ouro' : pct <= 30 ? 'prata' : 'bronze');
export function saudacao(h = new Date().getHours()) { return h < 5 || h >= 18 ? 'Boa noite' : h < 12 ? 'Bom dia' : 'Boa tarde'; }

export function iniciarConsole(V) {
  const { steam, BOTAO } = V;
  const cliente = () => steam().SteamClient ?? window.SteamClient;
  const aviso = (t, e) => console.warn('Vitral: ' + t, e);
  // Os estilos das opções podem chegar depois deste script: até lá, "desligado" ainda não é uma resposta
  const inicio = performance.now(), carregando = () => performance.now() - inicio < 3000;
  const minutos = (nome) => parseInt(getComputedStyle(pagina).getPropertyValue(nome)) || 0;
  let novo = false, s = '';

  /* ---------- Dados do jogo ---------- */

  const guardados = new Map();
  // Guarda a resposta por alguns minutos, para não perguntar de novo a cada troca de jogo
  function guardar(chave, min, buscar) {
    const g = guardados.get(chave);
    if (g && Date.now() - g.quando < min * 6e4) return g.valor;
    const novo = { quando: Date.now() };
    // Falhou (sem internet, por exemplo): só vale por 1 minuto, e depois tenta de novo
    novo.valor = buscar().catch(() => { novo.quando = Date.now() - (min - 1) * 6e4; return null; });
    guardados.set(chave, novo);
    return novo.valor;
  }
  const conquistasDe = (id) => guardar('c' + id, 3, async () => {
    if (!V.daLoja(id)) return null;
    const lista = (await cliente().Apps.GetMyAchievementsForApp(String(id)))?.data?.rgAchievements;
    return lista?.length ? lista : null;
  });
  const raridadesDe = (id) => guardar('r' + id, 720, async () => {
    const r = await fetch('https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/?gameid=' + id);
    return new Map((await r.json()).achievementpercentages.achievements.map((a) => [a.name, +a.percent]));
  });
  const novidadeDe = (id) => guardar('n' + id, 30, async () => {
    const loja = await V.lojaDe(id);
    if (!loja) return null;
    const r = await fetch(`https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?count=1&maxlength=1&feeds=steam_community_announcements&appid=${loja}`);
    return (await r.json()).appnews?.newsitems?.[0]?.title ?? null;
  });
  const logoDe = (id) => guardar('l' + id, 720, async () => {
    const loja = steam().appDetailsStore, visto = V.jogo(id);
    const daSteam = () => { try { return loja.GetLogoImages(visto).rgLogoImages ?? []; } catch { return []; } };
    let lista = daSteam();
    if (!lista.length && loja?.RegisterForAppData) {
      // A Steam só diz qual é o logo depois de ler os detalhes do jogo
      await new Promise((ok) => {
        let r;
        const fim = () => { r?.unregister?.(); ok(); };
        r = loja.RegisterForAppData(+id, () => setTimeout(fim));
        setTimeout(fim, 2500);
      });
      lista = daSteam();
    }
    const enderecos = [...lista, ...(V.daLoja(id) ? [CDN + id + '/logo.png'] : [])];
    for (const u of enderecos) {
      const url = new URL(u, steam().location.href).href;
      try { return await V.carregar(url); } catch { /* tenta o próximo */ }
    }
    if (enderecos.length) throw new Error('nenhum logo carregou');
    return null;
  });
  const amigosEm = (id) => {
    try { return steam().friendStore.allFriends.filter((a) => +a.persona?.m_unGamePlayedAppID === +id).length; } catch { return null; }
  };
  async function marcaDo(id, classe) {
    const url = await logoDe(id);
    if (!url) return el('div', 'vitral-nome', V.jogo(id)?.display_name ?? '');
    const i = el('img', classe ?? 'vitral-logo');
    i.alt = V.jogo(id)?.display_name ?? ''; i.referrerPolicy = 'no-referrer'; i.src = url;
    return i;
  }
  const progresso = (parte) => {
    const i = el('i'); i.style.width = Math.round(parte * 100) + '%';
    return el('div', 'vitral-barra', i);
  };

  /* ---------- 1. Tamanho (zoom) ---------- */

  // Automático: em tela 4K, 25% maior que o normal da Steam, para ler do sofá; nas outras, o normal.
  // A escolha feita nas opções do tema vale mais
  const pedido = () => minutos('--vitral-bp-zoom') / 100;
  let zoom = 1;
  const MARCA = 'vitral-tamanho-tv';
  let ultimaEscala = -1e5;
  // Usa a escala da própria Steam, que vale para tudo, até a Loja. A marca guarda o que foi pedido
  // aqui: se a pessoa mudar o tamanho nos Ajustes, a escolha dela fica
  function verTamanho() {
    if (carregando()) return;
    const a = steam().settingsStore?.settings, w = cliente()?.Window;
    if (!a?.flAutoDisplayScaleFactor || !w?.SetGamepadUIManualDisplayScaleFactor || !innerWidth || performance.now() - ultimaEscala < 5000) return;
    let marca = null;
    try { marca = JSON.parse(localStorage.getItem(MARCA)); } catch { /* sem marca */ }
    const auto = a.flAutoDisplayScaleFactor, minha = marca && Math.abs(a.flCurrentDisplayScaleFactor - marca.valor) < 0.02;
    const normal = () => { localStorage.removeItem(MARCA); ultimaEscala = performance.now(); w.SetGamepadUIAutoDisplayScale(true); };
    if (!novo) { if (minha) normal(); else if (marca) localStorage.removeItem(MARCA); return; }
    if (marca ? marca.zoom === zoom && (!minha || Math.abs(marca.auto - auto) < 0.01) : zoom === 1 || (!pedido() && !a.bDisplayIsUsingAutoScale)) return;
    if (zoom === 1) return normal();
    // Sem deixar a tela com menos de 1040 pontos de largura
    const valor = Math.max(a.flMinDisplayScaleFactor || 0.5, Math.min(auto * zoom, Math.max(auto, (innerWidth * devicePixelRatio) / 1040), a.flMaxDisplayScaleFactor || 9));
    localStorage.setItem(MARCA, JSON.stringify({ auto, zoom, valor }));
    ultimaEscala = performance.now();
    w.SetGamepadUIManualDisplayScaleFactor(valor);
  }
  // As medidas do tema e as capas do Início acompanham o zoom. --vw vale 1vw no tamanho de TV (125%)
  function verMedidas() {
    zoom = pedido() || (innerHeight * devicePixelRatio >= 2000 ? 1.25 : 1);
    const vw = (zoom / 1.25).toFixed(3) + 'vw';
    for (const p of [pagina, V.janelaDe('MainNavMenuContainer')?.document.documentElement])
      if (p && p.style.getPropertyValue('--vw') !== vw) p.style.setProperty('--vw', vw);
    pagina.classList.toggle('vitral-tv', novo && zoom > 1.1);
    const capa = document.querySelectorAll('[role="listitem"][data-id]:not([data-id="0"])')[1]?.offsetWidth;
    if (!novo || !capa) return pagina.style.removeProperty('--vitral-escala');
    pagina.style.setProperty('--vitral-escala', Math.max(0.4, Math.min(1.15, (innerWidth * 0.094 * zoom) / capa)).toFixed(4));
  }

  /* ---------- 2. Informações do jogo no Início ---------- */

  let info = null, infoDe = '';
  const dado = (valor, nome) => valor && el('div', '', el('b', '', valor), el('span', '', nome));
  // Instalado ou não: muda sozinho quando a instalação termina
  function verSituacao(linha, id) {
    const tem = V.instalado(id), valor = String(tem);
    if (!linha || linha.dataset.tem === valor) return;
    linha.dataset.tem = valor;
    linha.replaceChildren(...(tem === null ? [] : [traco(tem ? 'pronto' : 'baixar'), tem ? 'Instalado' : 'Não instalado']));
  }
  async function verInfo(base, id) {
    if (!base || !id) { info?.remove(); info = null; infoDe = ''; return; }
    if (info?.parentElement !== base) { info?.remove(); info = el('div'); info.id = 'vitral-info'; base.append(info); infoDe = ''; }
    const fila = V.fila();
    if (fila) info.style.bottom = `calc(${Math.round(base.getBoundingClientRect().bottom - fila.getBoundingClientRect().top)}px + 6 * var(--vw))`;
    if (infoDe === id) return verSituacao(info.classList.contains('vitral-on') && info.querySelector('.vitral-situacao'), id);
    infoDe = id;
    info.classList.remove('vitral-on');
    const meu = info;
    const [marca, lista] = await Promise.all([marcaDo(id), Promise.race([conquistasDe(id), esperar(1500)]), esperar(200)]);
    if (infoDe !== id || info !== meu) return;
    const j = V.jogo(id);
    const dados = (l) => el('div', 'vitral-dados',
      dado(horas(j?.minutes_playtime_forever), 'jogadas'),
      dado(ultimaVez(j?.rt_last_time_played), 'última vez'),
      l && dado(`${l.filter((c) => c.bAchieved).length} de ${l.length}`, 'conquistas'));
    const situacao = el('div', 'vitral-situacao');
    verSituacao(situacao, id);
    info.replaceChildren(marca, situacao, dados(lista));
    info.classList.add('vitral-on');
    if (!lista) conquistasDe(id).then((l) => { if (l && infoDe === id && info === meu) info.lastChild.replaceWith(dados(l)); });
  }

  /* ---------- Fundo com a arte, atrás da página do jogo e da Biblioteca ---------- */

  let fundo = null, fundoDe = '';
  // As camadas da Steam que cobrem a tela toda ficam transparentes enquanto a arte está atrás
  function limparCamadas(raiz) {
    const ver = (e, nivel) => {
      if (nivel > 20 || e === fundo) return;
      const q = e.getBoundingClientRect();
      if (q.width < innerWidth * 0.85 || q.height < innerHeight * 0.55) return;
      if (!e.hasAttribute('data-vitral-limpo')) {
        const c = getComputedStyle(e);
        if (c.backgroundImage !== 'none' || !/^(transparent|rgba\(.*, 0\))$/.test(c.backgroundColor)) e.setAttribute('data-vitral-limpo', '');
      }
      for (const f of e.children) ver(f, nivel + 1);
    };
    for (const f of raiz.children) ver(f, 0);
  }
  function verFundo(id, modo) {
    const raiz = document.getElementById('Main');
    if (!id || !raiz) {
      if (!fundo) return;
      fundo.remove(); fundo = null; fundoDe = '';
      document.querySelectorAll('[data-vitral-limpo]').forEach((e) => e.removeAttribute('data-vitral-limpo'));
      return;
    }
    if (fundo?.parentElement !== raiz) {
      fundo?.remove(); fundo = el('div'); fundo.id = 'vitral-fundo'; fundoDe = '';
      raiz.prepend(fundo);
    }
    fundo.dataset.modo = modo;
    limparCamadas(raiz);
    if (fundoDe === id) return;
    fundoDe = id;
    V.arteDe(id).then((arte) => {
      if (arte && fundoDe === id && fundo) V.camada(fundo, arte);
    });
  }

  /* ---------- 3. Página do jogo ---------- */

  const paginaDoJogo = () => V.rota().match(/^\/library\/app\/(\d+)(?!.*\/achievements)/)?.[1] ?? '';
  let cartoes = null, cartoesDe = '', cartaoEscolhido = null;
  // Primeiro elemento que recebeu a marca do CSS (os nomes das classes mudam a cada versão da Steam)
  const marcas = new Map();
  function marcado(nome) {
    const g = marcas.get(nome);
    if (g?.isConnected) return g;
    for (const e of document.querySelectorAll('#Main div'))
      if (getComputedStyle(e).getPropertyValue(nome).trim() === '1') { marcas.set(nome, e); return e; }
    return null;
  }
  const cartao = (titulo, texto, extra) => el('div', 'vitral-cartao', el('b', '', titulo), el('span', '', texto), extra);
  // O cartão de conquistas é do tema: a navegação da Steam não o conhece, então a escolha dele fica aqui
  function escolherCartao(c) {
    cartaoEscolhido?.classList.remove('vitral-foco');
    cartaoEscolhido = c;
    c?.classList.add('vitral-foco');
    return true;
  }
  function verJogo(id) {
    if (!id) { escolherCartao(null); cartoes?.forEach((c) => c.remove()); cartoes = null; cartoesDe = ''; return; }
    const linha = marcado('--vitral-cartoes');
    if (!linha) return;
    if (cartoesDe !== id || !cartoes?.[0].isConnected) {
      escolherCartao(null);
      cartoes?.forEach((c) => c.remove());
      cartoesDe = id;
      const n = amigosEm(id), noticia = cartao('Novidades', 'Role para baixo para ver');
      cartoes = [...(n === null ? [] : [cartao('Amigos', n ? `${n} jogando` : 'Ninguém agora')]), noticia];
      linha.append(...cartoes);
      const meus = cartoes;
      conquistasDe(id).then((l) => {
        // Se a linha foi refeita enquanto isso, quem põe o cartão é a vez mais nova
        if (!l || cartoes !== meus || !cartoes[0].isConnected) return;
        const n = l.filter((c) => c.bAchieved).length, c = cartao('Conquistas', `${n} de ${l.length}`);
        c.dataset.abre = '';
        c.append(progresso(n / l.length));
        c.addEventListener('click', () => steam().SteamUIStore.WindowStore.GamepadUIMainWindowInstance.Navigate(`/library/app/${id}/achievements/my/individual`));
        cartoes[0].before(c);
        cartoes.unshift(c);
      });
      novidadeDe(id).then((t) => { if (t) noticia.lastChild.textContent = t; });
    }
  }
  document.addEventListener('scroll', (e) => {
    if (s === 'jogo' && fundo && e.target.scrollHeight > innerHeight && e.target.clientHeight > innerHeight * 0.5)
      fundo.toggleAttribute('data-baixo', e.target.scrollTop > innerHeight * 0.25);
  }, { capture: true, passive: true });
  const folhas = (e) => [...(e?.querySelectorAll('.Focusable') ?? [])].filter((f) => !f.querySelector('.Focusable') && f.getClientRects().length);
  function botaoJogo(b) {
    const barra = marcado('--vitral-jogar'), linha = marcado('--vitral-cartoes');
    if (cartaoEscolhido && b === BOTAO.OK) { cartaoEscolhido.click(); return true; }
    if (!barra || b < BOTAO.CIMA || b > BOTAO.DIREITA) return false;
    const nosso = cartoes?.find((c) => 'abre' in c.dataset && c.isConnected);
    const deBaixo = [...folhas(linha), ...(nosso ? [nosso] : [])], deCima = folhas(barra).filter((f) => !linha?.contains(f));
    const aqui = cartaoEscolhido ?? document.querySelector('.gpfocus'), fila = [deCima, deBaixo].find((f) => f.includes(aqui));
    if (!fila) return false;
    const ir = (alvo) => { if (alvo === nosso) return escolherCartao(nosso); escolherCartao(null); return V.selecionar(alvo); };
    if (b === BOTAO.ESQUERDA || b === BOTAO.DIREITA) {
      const alvo = fila[fila.indexOf(aqui) + (b === BOTAO.DIREITA ? 1 : -1)];
      if (alvo) ir(alvo);
      return true;
    }
    if (b === BOTAO.BAIXO && fila === deCima && deBaixo.length) return ir(deBaixo[0]);
    if (b === BOTAO.CIMA && fila === deBaixo && deCima.length) return ir(deCima[0]);
    escolherCartao(null);
    return false;
  }

  /* ---------- 4. Abertura do jogo ---------- */

  let abertura = null, acaoAberta = null, relogioAbertura = 0;
  function fecharAbertura() {
    clearTimeout(relogioAbertura);
    const a = abertura;
    abertura = null; acaoAberta = null;
    if (!a) return;
    a.classList.remove('vitral-on');
    setTimeout(() => a.remove(), 500);
    V.logo();
  }
  async function abrirJogo(acao, id) {
    fecharAbertura();
    acaoAberta = acao;
    const a = abertura = el('div'); a.id = 'vitral-abertura';
    const origem = [...document.querySelectorAll(`[role="listitem"][data-id="${id}"] img, [data-vitral-escolhida] img`)].find((i) => i.getClientRects().length);
    if (origem) {
      const q = origem.getBoundingClientRect(), capa = el('img', 'vitral-capa');
      capa.alt = ''; capa.src = origem.currentSrc || origem.src;
      Object.assign(capa.style, { left: q.left + 'px', top: q.top + 'px', width: q.width + 'px', height: q.height + 'px' });
      capa.style.setProperty('--x', innerWidth / 2 - q.left - q.width / 2 + 'px');
      capa.style.setProperty('--y', innerHeight / 2 - q.top - q.height / 2 + 'px');
      a.append(capa);
    }
    const centro = el('div', 'vitral-centro');
    a.prepend(el('div', 'vitral-tela'));
    a.append(centro);
    document.body.append(a);
    a.getBoundingClientRect(); a.classList.add('vitral-on');
    relogioAbertura = setTimeout(fecharAbertura, 90000);
    V.logo();
    const [arte, marca] = await Promise.all([Promise.race([V.arteDe(id), esperar(3000)]), marcaDo(id)]);
    if (abertura !== a) return;
    if (arte) V.camada(a.firstChild, arte);
    centro.append(marca, el('div', 'vitral-barra vitral-andando', el('i')));
  }
  // Jogo que não é da Steam chega com um número longo; o do jogo fica na metade de cima
  const numero = (j) => { const n = BigInt(j); return String(n >> 32n || n); };
  // Fica no webhelper_js.txt da Steam: sem isto não dá para saber por que a tela saiu
  const conta = (t) => console.info('Vitral: abertura do jogo: ' + t);
  const comecar = (acao, j) => {
    conta(`começa (novo=${novo} escondida=${document.hidden} foco=${document.hasFocus()})`);
    if (novo && !document.hidden && document.hasFocus()) abrirJogo(acao, numero(j));
  };
  // A pergunta da Steam já foi respondida: a tela volta
  const voltarAbertura = (acao, jogo) => { if (perguntou === acao) { perguntou = 0; comecar(acao, jogo); } };
  let espera = 0, perguntou = 0;
  // Com o jogo rodando a Steam deixa esta janela preta: aqui fica a arte dele
  let rodando = null, rodandoDe = '';
  function verRodando() {
    let id = '';
    try { if (novo && V.rota().startsWith('/apprunning')) id = String(steam().SteamUIStore.MainRunningApp?.appid ?? ''); } catch { /* nenhum */ }
    if (rodandoDe === id && (!id || rodando?.isConnected)) return;
    rodando?.remove(); rodando = null; rodandoDe = id;
    if (!id) return;
    const r = rodando = el('div', '', el('div', 'vitral-tela')), centro = el('div', 'vitral-centro');
    r.id = 'vitral-rodando';
    r.append(centro);
    document.body.append(r);
    V.arteDe(id).then((arte) => { if (arte && rodando === r) V.camada(r.firstChild, arte); });
    marcaDo(id).then((marca) => { if (rodando === r) centro.append(marca, el('p', '', 'Jogo aberto')); });
  }
  const ouvintes = [];
  try {
    const A = cliente().Apps;
    ouvintes.push(
      A.RegisterForGameActionStart((acao, jogo, nome) => {
        if (nome === 'LaunchApp') comecar(acao, jogo);
      }),
      A.RegisterForGameActionTaskChange((acao, jogo, nome, etapa) => {
        if (nome !== 'LaunchApp') return;
        clearTimeout(espera);
        if (etapa === 'CreatingProcess') voltarAbertura(acao, jogo);
      }),
      // O processo já existe, mas a janela do jogo ainda pode demorar: a tela sai quando o jogo assume o foco
      A.RegisterForGameActionEnd((acao) => {
        if (acao === acaoAberta) { clearTimeout(relogioAbertura); relogioAbertura = setTimeout(fecharAbertura, 12000); }
      }),
      // A Steam precisa mostrar ou perguntar algo: a frente é dela
      A.RegisterForGameActionUserRequest((acao, jogo, nome, etapa) => {
        // Estas duas vêm em toda abertura e a Steam responde sozinha; só se a resposta demorar há algo na tela
        clearTimeout(espera);
        const mostrar = () => { conta('sai, a Steam pede ' + etapa); perguntou = acao; fecharAbertura(); };
        if (etapa === 'CreatingProcess') return voltarAbertura(acao, jogo);
        if (etapa === 'ShowInterstitials') espera = setTimeout(mostrar, 2500); else mostrar();
      }),
      ...['RegisterForGameActionShowError', 'RegisterForGameActionShowUI'].map((f) => A[f]?.(() => { conta('sai, ' + f); fecharAbertura(); })));
  } catch (e) { aviso('a abertura do jogo fica a da Steam', e); }
  addEventListener('blur', () => { if (abertura) setTimeout(() => { if (!document.hasFocus()) { conta('sai, outra janela na frente'); fecharAbertura(); } }, 1200); });

  /* ---------- 5. Biblioteca ---------- */

  let titulo = null, jogoDaGrade = '', parado = 0, fundoDaGrade = '';
  function jogoEm(e) {
    for (let f = V.fibra(e), n = 0; f && n < 60; f = f.return, n++) {
      const id = f.memoizedProps?.app?.appid;
      if (id) return String(id);
    }
    return '';
  }
  // Seis capas por linha no tamanho de TV e mais em zoom menor. A grade da Steam lê as medidas de "props": aqui elas chegam já trocadas
  const grades = new WeakSet();
  function ajustarGrade(e) {
    let f = V.fibra(e);
    while (f && !(f.stateNode?.ComputeLayout && f.stateNode?.GetChildren)) f = f.return;
    const g = f?.stateNode;
    if (!g || grades.has(g)) return;
    grades.add(g);
    let p = g.props;
    const trocar = (x) => {
      if (!novo || !x || !(x.childHeight > x.childWidth * 1.3)) return x;
      const n = Math.max(4, Math.round(7.5 / zoom)), vao = Math.round(innerWidth * 0.096 / n), largura = innerWidth * 0.91 - x.paddingLeft - x.paddingRight;
      const w = Math.floor((largura - vao * (n - 1)) / n);
      if (x.refItemsPerRow) x.refItemsPerRow.current = n;
      return { ...x, childWidth: w, childHeight: Math.round(w * 1.5), gridColumnGap: vao, gridRowGap: vao, scaleGridItems: 1, iItemsPerRow: n };
    };
    Object.defineProperty(g, 'props', { configurable: true, get: () => trocar(p), set: (x) => { p = x; } });
    g.forceUpdate(() => g.ComputeLayout());
  }
  function verBiblioteca(sim) {
    if (!sim) { titulo?.remove(); titulo = null; jogoDaGrade = fundoDaGrade = ''; clearTimeout(parado); return; }
    const grade = document.querySelector('#Main [role="grid"]');
    if (grade) try { ajustarGrade(grade); } catch (e) { aviso('a grade ficou como a da Steam', e); }
    if (!titulo?.isConnected) { titulo = el('div', '', el('b'), el('span')); titulo.id = 'vitral-titulo'; document.body.append(titulo); jogoDaGrade = ''; }
    const foco = document.querySelector('#Main [role="grid"] .gpfocus') ?? (jogoDaGrade ? null : grade?.querySelector('[role="link"]'));
    const id = foco ? jogoEm(foco) : '';
    if (id && id !== jogoDaGrade) {
      jogoDaGrade = id;
      const j = V.jogo(id), h = horas(j?.minutes_playtime_forever);
      titulo.firstChild.textContent = j?.display_name ?? '';
      titulo.lastChild.textContent = h ? h + ' jogadas' : 'Ainda não jogado';
      clearTimeout(parado);
      parado = setTimeout(() => { fundoDaGrade = id; V.logo(); }, 450);
    }
  }

  /* ---------- 7. Ajustes rápidos ---------- */

  let rapido = null, folhaRapida = null;
  function verRapido() {
    const j = V.janelaDe('QuickAccess-NA');
    if (j !== rapido || (folhaRapida && !folhaRapida.isConnected)) {
      rapido = j; folhaRapida = null;
      if (j) {
        folhaRapida = j.document.createElement('link');
        folhaRapida.rel = 'stylesheet';
        folhaRapida.href = new URL('bigpicture-rapido.css', import.meta.url).href;
        j.document.head.append(folhaRapida);
        // As cores do tema não são carregadas nesta janela: a do painel vem da página
        j.document.documentElement.style.setProperty('--vitral-bp-painel', getComputedStyle(pagina).getPropertyValue('--vitral-bp-painel'));
      }
    }
    rapido?.document.documentElement.classList.toggle('vitral-rapido', novo);
  }

  /* ---------- 8. Troféus ---------- */

  const paginaTrofeus = () => V.rota().match(/^\/library\/app\/(\d+)\/achievements\/my\b/)?.[1] ?? '';
  let trofeus = null, trofeusDe = '', linhaEscolhida = 0;
  function escolherLinha(n) {
    const linhas = trofeus?.querySelectorAll('.vitral-linha');
    if (!linhas?.length) return;
    linhas[linhaEscolhida]?.classList.remove('vitral-foco');
    linhaEscolhida = Math.max(0, Math.min(linhas.length - 1, n));
    linhas[linhaEscolhida].classList.add('vitral-foco');
    if (linhaEscolhida) linhas[linhaEscolhida].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    else trofeus.lastChild.scrollTo({ top: 0, behavior: 'smooth' });
  }
  async function verTrofeus(id) {
    if (trofeusDe === id) return;
    trofeusDe = id;
    trofeus?.remove(); trofeus = null; linhaEscolhida = 0;
    if (!id) return;
    const [lista, raras, arte] = await Promise.all([conquistasDe(id), Promise.race([raridadesDe(id), esperar(4000)]), Promise.race([V.arteDe(id), esperar(1500)])]);
    // Sem a lista, continua a página da Steam
    if (trofeusDe !== id || !lista) return;
    const pct = (c) => raras?.get(c.strID) ?? (c.flAchieved > 0 ? c.flAchieved : null);
    const ordem = [...lista].sort((a, b) => b.bAchieved - a.bAchieved || (a.bAchieved ? 1 : -1) * ((pct(a) ?? 50) - (pct(b) ?? 50)));
    const feitas = lista.filter((c) => c.bAchieved), conta = { ouro: 0, prata: 0, bronze: 0 };
    for (const c of feitas) if (pct(c) !== null) conta[metal(pct(c))]++;
    const linhas = ordem.map((c) => {
      const p = pct(c), secreta = c.bHidden && !c.bAchieved;
      const quantos = p === null ? '' : `${p < 1 ? 'Menos de 1' : (p <= 10 ? 'Só ' : '') + Math.round(p)}% dos jogadores têm`;
      const icone = el('span', 'vitral-trofeu ' + (!c.bAchieved ? 'fechado' : p === null ? 'bronze' : metal(p)), traco(c.bAchieved ? 'copa' : 'cadeado'));
      return el('div', 'vitral-linha', icone, el('div', '',
        el('b', '', secreta ? 'Conquista secreta' : c.strName),
        el('span', '', secreta ? 'Continue jogando para descobrir' : c.strDescription || '')), quantos && el('em', '', quantos));
    });
    const t = el('div', '',
      el('div', 'vitral-tela'),
      el('header', '',
        el('div', '', el('h1', '', V.jogo(id)?.display_name ?? 'Conquistas'), progresso(feitas.length / lista.length), el('p', '', `${feitas.length} de ${lista.length} conquistas`)),
        lista.some((c) => pct(c) !== null) && el('div', 'vitral-soma', ...Object.entries(conta).map(([m, n]) => el('span', '', el('i', 'vitral-trofeu ' + m, traco('copa')), String(n))))),
      el('div', 'vitral-lista', ...linhas));
    t.id = 'vitral-trofeus';
    trofeus = t;
    document.body.append(t);
    if (arte) V.camada(t.firstChild, arte);
    escolherLinha(0);
  }
  function botaoTrofeus(e, b) {
    const passo = { [BOTAO.CIMA]: -1, [BOTAO.BAIXO]: 1, [BOTAO.LB]: -8, [BOTAO.RB]: 8, [BOTAO.LT]: -8, [BOTAO.RT]: 8 }[b];
    if (passo) { escolherLinha(linhaEscolhida + passo); return true; }
    // A lista é só para ver; Voltar e o botão Steam continuam sendo da Steam
    return b === BOTAO.OK || b === 3 || b === BOTAO.ALTO || b === BOTAO.ESQUERDA || b === BOTAO.DIREITA;
  }

  /* ---------- 9. Descanso de tela ---------- */

  let descanso = null, ultimoToque = performance.now(), acordou = -1e5, mouse = null, giro = 0;
  function recentes(n) {
    try {
      const u = steam(), todos = u.collectionStore?.allGamesCollection?.allApps ?? u.appStore.allApps;
      return [...todos].filter((a) => a.rt_last_time_played && (V.daLoja(a.appid) || a.BIsShortcut?.())).sort((a, b) => b.rt_last_time_played - a.rt_last_time_played).slice(0, n).map((a) => String(a.appid));
    } catch { return []; }
  }
  function sairDoDescanso() {
    ultimoToque = performance.now();
    if (!descanso) return;
    clearInterval(giro);
    const d = descanso;
    descanso = null; acordou = performance.now();
    d.classList.remove('vitral-on');
    setTimeout(() => d.remove(), 600);
    V.logo();
  }
  async function descansar() {
    const ids = recentes(12);
    if (!ids.length) for (const c of document.querySelectorAll('[role="listitem"][data-id]')) if (V.daLoja(c.dataset.id)) ids.push(c.dataset.id);
    if (!ids.length) { ultimoToque = performance.now(); return; }
    const relogio = el('b'), data = el('span'), canto = el('div', 'vitral-relogio', relogio, data), d = el('div', '', el('div', 'vitral-tela'), canto);
    d.id = 'vitral-descanso';
    descanso = d;
    document.body.append(d);
    let n = -1;
    const acertar = () => { relogio.textContent = hora(); data.textContent = maiuscula(new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })); };
    const passar = async () => {
      acertar();
      for (let k = 0; k < ids.length; k++) {
        n = (n + 1) % ids.length;
        const arte = await V.arteDe(ids[n]);
        if (descanso !== d) return;
        if (arte) { V.camada(d.firstChild, arte, 2000); break; }
      }
      canto.classList.toggle('vitral-direita', n % 2 === 1); // o relógio também muda de lugar, para não marcar a TV
    };
    acertar();
    await passar();
    if (descanso !== d) return;
    d.classList.add('vitral-on');
    giro = setInterval(passar, 14000);
    V.logo();
  }
  function verDescanso() {
    const min = minutos('--vitral-bp-descanso');
    if (descanso) { if (!novo || !min || V.jogando() || document.hidden) sairDoDescanso(); return; }
    if (!novo || !min || V.jogando() || document.hidden || !document.hasFocus() || abertura || boasVindas || V.coberto() || s === 'store') { ultimoToque = performance.now(); return; }
    if (performance.now() - ultimoToque > min * 6e4) descansar();
  }
  // Qualquer toque acorda, e esse primeiro toque não faz mais nada
  function toque(e) {
    if (e?.type === 'pointermove') {
      const antes = mouse; mouse = [e.screenX, e.screenY];
      if (!antes || Math.hypot(mouse[0] - antes[0], mouse[1] - antes[1]) < 6) return;
      if (boasVindas) return;
    }
    const tapado = descanso || boasVindas;
    if (e?.type === 'pointerdown') escolherCartao(null);
    sairDoDescanso();
    if (boasVindas) entrar();
    if (tapado && e?.cancelable && e.type !== 'pointermove') V.segurar(e);
  }
  for (const t of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(t, toque, { capture: true, passive: false });
  addEventListener('click', (e) => { if (performance.now() - acordou < 400) V.segurar(e); }, true);
  try {
    ouvintes.push(cliente().Input.RegisterForControllerInputMessages((c, b, apertou) => { if (apertou && !document.hidden) toque(); }));
  } catch (e) { aviso('o descanso de tela só vê os botões que chegam à página', e); }

  /* ---------- 10. Boas-vindas ---------- */

  let boasVindas = null, jaEntrou = false;
  function entrar() {
    const w = boasVindas;
    if (!w) return;
    boasVindas = null; acordou = performance.now();
    w.classList.remove('vitral-on');
    setTimeout(() => w.remove(), 700);
    V.logo();
  }
  function verBoasVindas(ligadas) {
    if (boasVindas) {
      if (!novo || V.jogando()) entrar();
      else boasVindas.querySelector('h1').textContent = saudacao();
      return;
    }
    if (jaEntrou || ((!novo || !ligadas) && carregando())) return;
    jaEntrou = true;
    if (!novo || !ligadas || V.jogando()) return;
    const w = boasVindas = el('div', 'vitral-on', el('div', 'vitral-tela'),
      el('div', 'vitral-centro', el('h1', '', saudacao()), el('div', 'vitral-bola', traco('controle')), el('p', '', 'Aperte qualquer botão do controle')));
    w.id = 'vitral-boasvindas';
    document.body.append(w);
    (async () => {
      for (let k = 0; k < 20 && boasVindas === w; k++) {
        const id = recentes(1)[0];
        if (id) { const arte = await V.arteDe(id); if (arte && boasVindas === w) V.camada(w.firstChild, arte); return; }
        await esperar(500);
      }
    })();
  }

  /* ---------- Tudo junto ---------- */

  addEventListener('pagehide', () => { for (const o of ouvintes) o?.unregister?.(); clearInterval(giro); });

  return {
    // Tela por cima de tudo: a música espera e os botões não passam
    ocupado: () => !!(descanso || boasVindas || abertura),
    // Primeira passada, antes de o resto da página ser montado
    antes(ligado) {
      novo = ligado;
      pagina.classList.toggle('vitral-console', novo);
      verMedidas();
      try { verTamanho(); } catch (e) { aviso('o tamanho da tela não mudou', e); }
      verBoasVindas(V.ligada('--vitral-bp-boasvindas'));
    },
    depois(tela, base, id) {
      const jogo = novo && !tela ? paginaDoJogo() : '', copa = novo && !tela ? paginaTrofeus() : '';
      s = tela || (jogo ? 'jogo' : copa ? 'trofeus' : '');
      pagina.dataset.vitralTela = novo ? s : '';
      const partes = [
        () => verInfo(novo && s === 'home' ? base : null, id),
        () => verBiblioteca(novo && s === 'library'),
        () => verFundo(jogo || (s === 'library' ? fundoDaGrade : ''), s),
        () => verJogo(jogo),
        () => verRodando(),
        () => verTrofeus(copa),
        () => verRapido(),
        () => verDescanso(),
      ];
      // Se uma atualização da Steam quebrar uma parte, as outras continuam
      for (const p of partes) try { Promise.resolve(p()).catch((e) => aviso('uma parte falhou', e)); } catch (e) { aviso('uma parte falhou', e); }
    },
    botao(e, b) {
      if (descanso || boasVindas) { sairDoDescanso(); entrar(); return true; }
      ultimoToque = performance.now();
      if (ultimoToque - acordou < 350) return true;
      // Voltar só tira a tela da frente. O botão Steam e os outros especiais continuam sendo da Steam
      if (abertura) { if (b === BOTAO.CANCELAR) fecharAbertura(); return b >= BOTAO.OK && b <= BOTAO.DIREITA; }
      if (!novo || V.coberto()) return false;
      if (s === 'jogo') return botaoJogo(b);
      if (s === 'trofeus' && trofeus) return botaoTrofeus(e, b);
      return false;
    },
  };
}
