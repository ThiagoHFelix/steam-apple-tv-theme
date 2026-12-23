// Vitral: menu do botão Steam na janela que aparece por cima do jogo, quando ele é aberto pelo Big Picture.
import { criarLateral } from './bigpicture-lateral.js';

const steam = () => { try { return window.opener ?? window; } catch { return window; } };
const instancia = () => { try { return steam().SteamUIStore.WindowStore.GetWindowInstanceFromWindow(window); } catch { return null; } };

// Às vezes a Steam tira da lista de jogos abertos um jogo que continua aberto (visto num que não é dela): o menu
// fica sem o jogo, e esta janela não sai mais da frente dele. Se esta janela existe, o jogo está aberto: ele volta
// para a lista e, quando a janela some, a Steam refaz a lista.
let devolvido = false;
function acertarJogo() {
  const id = instancia()?.params?.appid, ui = steam().SteamUIStore, app = id && steam().appStore.GetAppOverviewByAppID(id);
  // 36: o jogo já está fechando
  if (!app || app.local_per_client_data?.display_status === 36 || ui.m_runningAppIDs.includes(id)) return;
  if (!devolvido) {
    devolvido = true;
    console.info(`Vitral: ${id} estava fora da lista de jogos abertos (estado ${app.display_status}, aqui ${app.local_per_client_data?.display_status})`);
    addEventListener('pagehide', () => ui.ScopeRunningApps());
  }
  ui.m_runningAppIDs.push(id);
}

function selecionar(e) {
  for (let f = e[Object.keys(e).find((k) => k.startsWith('__reactFiber$'))]; f; f = f.return)
    if (f.memoizedProps?.node?.BTakeFocus) return f.memoizedProps.node.BTakeFocus(2);
  return false;
}
// A barra preta de baixo, como na janela principal
const ligado = () => getComputedStyle(document.documentElement).getPropertyValue('--vitral-bp-novo').trim() === '1';
let devolver = null;
function verBarra() {
  const r = instancia().FooterStore;
  if (ligado() && !devolver) devolver = r.HideFooter().unhide;
  else if (!ligado() && devolver) { devolver(); devolver = null; }
  if (devolver && !document.getElementById('Footer') && r.m_flCurrentFooterHeight) r.m_flCurrentFooterHeight = 0;
  document.documentElement.classList.toggle('vitral-sem-barra', !!devolver);
}

let marcado = 0;
const chamar = () => { marcado ||= setTimeout(() => { marcado = 0; atualizar(); }, 60); };
const ver = criarLateral({
  ligado,
  instancia,
  jogoAberto: () => { try { return instancia()?.MainRunningApp; } catch { return null; } },
  selecionar,
  chamar,
});
// A sobreposição de quem joga pela janela comum não tem este menu
function atualizar() {
  if (!instancia()?.IsGamepadUIOverlayWindow?.()) return;
  try { acertarJogo(); } catch (e) { console.warn('Vitral: o jogo não voltou para a lista', e); }
  try { verBarra(); } catch (e) { console.warn('Vitral: a barra de baixo não foi escondida', e); }
  ver();
}
new MutationObserver((m) => { if (m.some((x) => x.target !== document.documentElement)) chamar(); })
  .observe(document.documentElement, { childList: true, subtree: true, attributeFilter: ['class'] });
setInterval(chamar, 1000);
chamar();
