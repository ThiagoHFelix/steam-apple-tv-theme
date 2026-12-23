// Vitral: menu do botão Steam em linha e, com um jogo aberto, cartões do jogo em cima dele.
// Usado pelo bigpicture.js (janela do Big Picture) e pelo bigpicture-jogo.js (janela por cima do jogo).

const BOTAO = { OK: 1, CANCELAR: 2, CIMA: 9, BAIXO: 10, ESQUERDA: 11, DIREITA: 12 };
const pagina = document.documentElement;
const steam = () => { try { return window.opener ?? window; } catch { return window; } };
const segurar = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };

// O menu e o painel rápido vivem em janelas próprias, presas a esta: chega-se nelas pela navegação da Steam
export function janelaDe(arvore) {
  try {
    for (const c of steam().FocusNavController.m_rgAllContexts) {
      if (c.RootWindow !== window) continue;
      const j = c.m_rgGamepadNavigationTrees.find((a) => a.id === arvore)?.Window;
      if (j && j !== window && !j.closed) return j;
    }
  } catch { /* fica o visual original */ }
  return null;
}

// V: { ligado(), instancia(), jogoAberto(), selecionar(elemento), chamar() }
export function criarLateral(V) {
  let lateral = null, folha = null, pronta = false, cartoes = null, cartoesDe = '', noCartao = -1, original = false, estava = false, fechando = 0;
  const raiz = () => lateral?.document.documentElement;
  const emUso = () => raiz()?.classList.contains('vitral-lateral');
  const itens = () => [...lateral.document.querySelectorAll('[role="menu"] [role="menuitem"]')];
  const fechar = () => { try { V.instancia().MenuStore.CloseSideMenus(); } catch { /* o botão Voltar também fecha */ } };
  const ir = (caminho) => { V.instancia().Navigate(caminho); fechar(); };

  // A janela principal fica separada da que aparece por cima do jogo: nela o menu vem sem o item do jogo
  const temItem = () => { try { return !!V.instancia().MainRunningApp; } catch { return false; } };
  const cliente = () => steam().SteamClient ?? window.SteamClient;
  const voltar = (j) => {
    if (temItem()) return itens()[0]?.click();
    fechar();
    cliente().Apps.RaiseWindowForGame(String(j.gameid ?? j.appid));
  };
  const ACOES = [
    ['Voltar ao jogo', (j) => j.display_name, voltar],
    ['Conquistas', () => 'Ver as deste jogo', (j) => ir(`/library/app/${j.appid}/achievements/my/individual`)],
    ['Capturas de tela', () => 'Abrir as mídias', () => ir('/media/grid')],
    ['Mais opções', () => (temItem() ? 'Controle, guias e notas' : 'Abrir a página do jogo'), (j) => { if (!temItem()) return ir(`/library/app/${j.appid}`); original = true; V.chamar(); }],
    ['Fechar o jogo', () => 'Salve antes de sair', (j, c) => {
      // Pede um segundo toque, porque o que não foi salvo se perde
      if (Date.now() - fechando > 5000) { fechando = Date.now(); c.lastChild.textContent = 'Aperte de novo'; setTimeout(() => { c.lastChild.textContent = 'Salve antes de sair'; }, 5000); return; }
      fechando = 0;
      cliente().Apps.TerminateApp(String(j.gameid ?? j.appid), false);
      fechar();
    }],
  ];
  function escolher(n) {
    noCartao = n;
    raiz()?.classList.toggle('vitral-em-cartao', n >= 0);
    cartoes?.querySelectorAll('button').forEach((b, i) => b.classList.toggle('vitral-foco', i === n));
  }
  function verCartoes(jogo) {
    const id = jogo ? String(jogo.appid) : '';
    if (cartoesDe === id && (!id || cartoes?.isConnected)) return;
    cartoes?.remove(); cartoes = null; cartoesDe = id;
    escolher(-1);
    if (!jogo) return;
    const d = lateral.document;
    cartoes = d.createElement('div');
    cartoes.id = 'vitral-cartoes';
    for (const [nome, texto, acao] of ACOES) {
      const b = d.createElement('button'), t = d.createElement('b'), s = d.createElement('span');
      b.type = 'button'; b.tabIndex = -1; t.textContent = nome; s.textContent = texto(jogo);
      b.append(t, s);
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', () => { try { acao(jogo, b); } catch (e) { console.warn('Vitral: o cartão não funcionou', e); } });
      cartoes.append(b);
    }
    d.body.append(cartoes);
  }
  function aoApertar(e) {
    if (!emUso()) return;
    const b = e.detail?.button;
    if (noCartao >= 0) {
      const lista = cartoes.querySelectorAll('button');
      if (b === BOTAO.CANCELAR) return;
      segurar(e);
      if (b === BOTAO.OK) { if (!e.detail.is_repeat) lista[noCartao].click(); }
      else if (b === BOTAO.BAIXO) escolher(-1);
      else if (b === BOTAO.ESQUERDA || b === BOTAO.DIREITA) escolher((noCartao + (b === BOTAO.DIREITA ? 1 : -1) + lista.length) % lista.length);
      return;
    }
    if (!(b >= BOTAO.CIMA && b <= BOTAO.DIREITA)) return;
    segurar(e);
    if (b === BOTAO.CIMA && cartoes) return escolher(0);
    if (b === BOTAO.CIMA || b === BOTAO.BAIXO) return;
    const lista = itens().filter((i) => i.classList.contains('Focusable') || i.classList.contains('gpfocus'));
    const i = lista.findIndex((x) => x.classList.contains('gpfocus'));
    const alvo = lista[i < 0 ? 0 : (i + (b === BOTAO.DIREITA ? 1 : -1) + lista.length) % lista.length];
    if (alvo) V.selecionar(alvo);
  }
  // O mouse só escolhe quando anda de verdade: parado, ele deixaria dois itens acesos
  function aoMover(e) {
    if (!emUso() || !(e.movementX || e.movementY)) return;
    const c = e.target.closest?.('#vitral-cartoes button'), i = e.target.closest?.('[role="menuitem"]');
    if (c) { const n = [...cartoes.children].indexOf(c); if (n !== noCartao) escolher(n); }
    else if (i && (noCartao >= 0 || !i.classList.contains('gpfocus'))) { escolher(-1); V.selecionar(i); }
  }
  function aoClicar(e) {
    if (emUso() && !e.target.closest?.('[role="menuitem"], #vitral-cartoes')) fechar();
  }
  return function ver() {
    const j = janelaDe('MainNavMenuContainer');
    if (j !== lateral || (folha && !folha.isConnected)) {
      lateral = j; pronta = false; folha = cartoes = null; cartoesDe = '';
      if (j) {
        folha = j.document.createElement('link');
        folha.rel = 'stylesheet';
        folha.onload = () => { pronta = true; V.chamar(); };
        folha.href = new URL('bigpicture-lateral.css', import.meta.url).href;
        j.document.head.append(folha);
        j.addEventListener('vgp_onbuttondown', aoApertar, true);
        j.addEventListener('mousemove', aoMover);
        j.addEventListener('click', aoClicar);
      }
    }
    let menuAberto = false;
    try { menuAberto = V.instancia().MenuStore.GetOpenSideMenu() === 1; } catch { /* fechado */ }
    if (!menuAberto) original = false;
    const jogo = V.jogoAberto() || null;
    // Transmissão de outro aparelho ou menu ainda incompleto: fica o original
    const lista = [...(lateral?.document.querySelector('[role="menu"]')?.children ?? [])];
    const divisoria = lista.slice(0, -1).some((c) => !c.querySelector('[role="menuitem"]'));
    const emLinha = V.ligado() && pronta && !original && lista.length > 1 && divisoria === temItem();
    const aberto = emLinha && menuAberto;
    if (lateral) verCartoes(emLinha ? jogo : null);
    for (const p of [pagina, raiz()]) {
      p?.classList.toggle('vitral-lateral', emLinha);
      p?.classList.toggle('vitral-aberto', aberto);
      p?.classList.toggle('vitral-com-jogo', emLinha && !!jogo);
    }
    // Às vezes o menu abre sem foco nenhum, e o primeiro botão só serviria para dar o foco
    if (aberto && !lateral.document.querySelector('.gpfocus')) { const i = itens()[0]; if (i) V.selecionar(i); }
    if (aberto !== estava) { estava = aberto; escolher(aberto && jogo ? 0 : -1); }
  };
}
