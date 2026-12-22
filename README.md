# Vitral

Tema escuro para a Steam, com painéis de vidro e cantos arredondados. Feito para o [Millennium](https://steambrew.app).

![Biblioteca](imagens/biblioteca.jpg)

![Menus e capas em movimento](imagens/menus.gif)

![Página do jogo](imagens/jogo.jpg)

![Configurações](imagens/configuracoes.jpg)

Também muda downloads, amigos e conversas, notificações, menus, a sobreposição dos jogos, a tela de login e o Big Picture, que ganha sons próprios.

## Cores

![Alguns dos fundos](imagens/cores.gif)

![Os doze fundos](imagens/cores.jpg)

São doze fundos em degradê, mais o cinza original. Em **Steam > Gerenciador de biblioteca do Millennium > Vitral**, escolha a cor, a intensidade, onde a luz aparece e a textura de grão. Depois clique em **Aplicar**.

## Instalar

1. Instale o [Millennium](https://steambrew.app) e baixe este repositório.
2. Na pasta baixada, rode no PowerShell (use `-SemSons` no final para manter os sons da Steam):

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\instalar.ps1
   ```

3. Feche a Steam em **Steam > Sair**, abra de novo e escolha **Vitral** nas configurações do Millennium.

## Desfazer

Escolha o tema padrão no Millennium. Para voltar os sons, rode `restaurar-sons.ps1` do mesmo jeito.

Uma atualização da Steam pode desfazer os sons ou partes do visual. Para os sons, rode o `instalar.ps1` de novo.

---

Tema não oficial, sem vínculo com a Valve.
