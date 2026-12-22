# Tema Apple TV para Steam

Tema para a Steam inspirado no aplicativo Apple TV, feito para o [Millennium](https://steambrew.app).

- **Biblioteca:** capas integradas ao fundo que se destacam ao passar o mouse, lista da esquerda em painel de vidro e menu do topo em pílula.
- **Página do jogo:** arte que se mistura ao fundo, botão branco em pílula e cartões.
- **Big Picture:** o mesmo visual, com o destaque na capa selecionada pelo controle.
- **Sons do Big Picture:** 15 sons originais, curtos e macios.

## Instalar

1. Instale o [Millennium](https://steambrew.app).
2. Nesta pasta, rode no PowerShell:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\instalar.ps1
   ```

3. Feche a Steam em **Steam > Sair** e abra de novo.
4. Nas configurações do Millennium, escolha o tema **Apple TV**.

Para instalar só o visual, sem os sons, acrescente `-SemSons`.

## Desfazer

- **Sons:** `powershell -ExecutionPolicy Bypass -File .\restaurar-sons.ps1`
- **Visual:** escolha o tema padrão nas configurações do Millennium.

## Depois de uma atualização da Steam

- Os sons antigos podem voltar. Rode o `instalar.ps1` de novo.
- Ao abrir, a Steam restaura sons com tamanho diferente do original. Por isso os do tema são completados com silêncio até o mesmo tamanho.
- Partes do visual podem parar de funcionar, porque a Steam gera os nomes das classes CSS e pode trocá-los. O nome original de cada uma está nos comentários do CSS.

## Pastas

| Caminho | Conteúdo |
| --- | --- |
| `tema/apple-tv/apple-tv.css` | Janela normal e menus |
| `tema/apple-tv/bigpicture.css` | Big Picture |
| `tema/apple-tv/skin.json` | Dados do tema e janelas em que ele entra |
| `sons/` | Sons do Big Picture |
| `ferramentas/gerar_sons.py` | Gera os sons de novo (Python, sem dependências) |

Tema não oficial, sem vínculo com a Apple ou a Valve. Os sons originais da Steam não fazem parte deste repositório.
