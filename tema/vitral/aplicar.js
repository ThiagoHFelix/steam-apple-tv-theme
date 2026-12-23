// Botão "Aplicar" e cartões de cor nas opções do Vitral. O Millennium só oferece recarregar ao sair do painel;
// o botão recarrega a interface da Steam na hora.
const ID = 'vitral-aplicar';

function navegador() {
  for (const janela of [window.opener, window]) {
    try {
      const b = janela?.SteamClient?.Browser;
      if (typeof b?.RestartJSContext === 'function') return b;
    } catch { /* janela fechada ou sem acesso */ }
  }
  return null;
}

function aplicar() {
  const b = navegador();
  if (b) b.RestartJSContext();
  // Sem acesso direto: fecha o painel, e o próprio Millennium pergunta se pode recarregar
  else document.querySelector('.MillenniumDesktopSidebar_Overlay')?.click();
}

function colocarBotao() {
  const painel = document.querySelector('.MillenniumDesktopSidebar[data-focused-item-type="THEME"]');
  if (!painel || document.getElementById(ID) || !painel.textContent.includes('Vitral')) return;
  const opcoes = painel.querySelector('.MillenniumThemeSliderValue')?.closest('.DialogBody');
  if (!opcoes) return;
  const botao = document.createElement('button');
  botao.id = ID;
  botao.type = 'button';
  botao.textContent = 'Aplicar';
  botao.addEventListener('click', aplicar);
  opcoes.append(botao);
}

// Cartões com miniatura no lugar da lista de cores. Cada um é pintado pelo próprio arquivo de cores/,
// com as variáveis valendo só dentro do cartão. Se algo faltar, a lista do Millennium continua lá.
const GRUPOS = [['Fosco', 'Fosco: '], ['Com brilho', '']];
const prefixoDe = (nome) => GRUPOS.find(([, prefixo]) => nome.startsWith(prefixo))[1];
let cores = null;
let folha = null;

const ler = async (caminho) => {
  const r = await fetch(new URL(caminho, import.meta.url));
  if (!r.ok) throw new Error(`${caminho}: ${r.status}`);
  return r.text();
};

async function lerCores() {
  const { values } = JSON.parse(await ler('skin.json')).Conditions.Cor;
  const nomes = Object.keys(values);
  const regras = await Promise.all(nomes.map(async (nome, i) => {
    const css = await ler(values[nome].TargetCss.src);
    const inicio = css.indexOf('{', css.indexOf('html:root'));
    if (inicio < 0) throw new Error(`${nome}: sem cores`);
    return `.vitral-cor.vitral-cor[data-cor="${i}"] ${css.slice(inicio)}`;
  }));
  return { nomes, css: regras.join('\n') };
}

// O React guarda no elemento as propriedades da lista, com a função que salva a escolha
function acharLista(painel) {
  for (const e of painel.querySelectorAll('.DialogDropDown, .DialogDropDown *, button')) {
    const chave = Object.keys(e).find((k) => k.startsWith('__reactFiber$'));
    for (let f = e[chave], n = 0; f && n < 15; f = f.return, n++) {
      const p = f.memoizedProps;
      if (Array.isArray(p?.rgOptions) && typeof p.onChange === 'function') {
        if (p.rgOptions.some((o) => o.label === 'Aurora boreal')) return { e, p };
        break;
      }
    }
  }
  return null;
}

function criarCartao(nome, i) {
  const c = document.createElement('button');
  c.type = 'button';
  c.className = 'vitral-cor';
  c.dataset.cor = i;
  c.innerHTML = '<span class="vitral-mini" aria-hidden="true"><span><i></i><i></i><i></i><i></i></span>'
    + '<span><b></b><b></b><b></b><u></u></span></span><span class="vitral-cor-nome"></span>';
  c.lastChild.textContent = nome.slice(prefixoDe(nome).length);
  return c;
}

function montarCartoes(painel) {
  const lista = acharLista(painel);
  if (!lista) return;
  let campo = lista.e;
  while (campo.parentElement && !campo.parentElement.matches('.DialogBody')) campo = campo.parentElement;
  if (!campo.parentElement || campo.nextElementSibling?.id === 'vitral-cores') return;
  const { nomes, css } = cores;
  // Só troca a lista se todas as opções dela tiverem cartão
  if (!lista.p.rgOptions.every((o) => nomes.includes(o.label))) return;

  if (!folha?.isConnected) {
    folha = document.createElement('style');
    folha.textContent = css;
    document.head.append(folha);
  }
  const caixa = document.createElement('div');
  caixa.id = 'vitral-cores';
  const marcar = (nome) => {
    for (const c of caixa.querySelectorAll('.vitral-cor')) c.setAttribute('aria-pressed', nomes[c.dataset.cor] === nome);
  };
  const escolher = (nome) => {
    try {
      const { p } = acharLista(painel);
      p.onChange(p.rgOptions.find((o) => o.label === nome));
      marcar(nome);
    } catch (erro) {
      console.error('[Vitral] cartões de cor:', erro);
      desistir = true;
      caixa.remove();
      campo.removeAttribute('data-vitral-cor');
    }
  };
  for (const [titulo, prefixo] of GRUPOS) {
    const grupo = document.createElement('div');
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', titulo);
    nomes.forEach((nome, i) => {
      if (prefixoDe(nome) !== prefixo) return;
      const c = criarCartao(nome, i);
      c.addEventListener('click', () => escolher(nome));
      grupo.append(c);
    });
    const t = document.createElement('p');
    t.textContent = titulo;
    caixa.append(t, grupo);
  }
  document.getElementById('vitral-cores')?.remove();
  campo.after(caixa);
  campo.setAttribute('data-vitral-cor', '');
  marcar(lista.p.strDefaultLabel);
}

let desistir = false;
let lendo = false;
async function colocarCores() {
  const achar = () => {
    const painel = document.querySelector('.MillenniumDesktopSidebar[data-focused-item-type="THEME"]');
    return painel?.textContent.includes('Vitral') ? painel : null;
  };
  if (desistir || lendo || !achar()) return;
  try {
    if (!cores) {
      lendo = true;
      cores = await lerCores();
      lendo = false;
    }
    const painel = achar();
    if (painel) montarCartoes(painel);
  } catch (erro) {
    lendo = false;
    desistir = true;
    console.error('[Vitral] cartões de cor:', erro);
  }
}

let espera = 0;
new MutationObserver(() => {
  if (!espera) espera = setTimeout(() => { espera = 0; colocarBotao(); colocarCores(); }, 100);
}).observe(document.documentElement, { childList: true, subtree: true, attributeFilter: ['data-focused-item-type'] });
colocarBotao();
colocarCores();
