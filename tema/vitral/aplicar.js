// Botão "Aplicar" nas opções do Vitral. O Millennium só oferece recarregar ao sair do painel;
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

let espera = 0;
new MutationObserver(() => {
  if (!espera) espera = setTimeout(() => { espera = 0; colocarBotao(); }, 100);
}).observe(document.documentElement, { childList: true, subtree: true, attributeFilter: ['data-focused-item-type'] });
colocarBotao();
