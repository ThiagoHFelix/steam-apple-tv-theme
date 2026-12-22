# Copia o tema e os sons para a Steam. Os sons originais sao guardados antes da troca.
param([string]$Steam, [switch]$SemSons)
$ErrorActionPreference = 'Stop'
if (-not $Steam) { $Steam = (Get-ItemProperty 'HKCU:\Software\Valve\Steam').SteamPath }
$temas = Join-Path $Steam 'millennium\themes'
$sons = Join-Path $Steam 'steamui\sounds'
if (-not (Test-Path $temas)) { throw "Millennium nao encontrado em $Steam. Instale em https://steambrew.app e tente de novo." }

$destino = Join-Path $temas 'vitral'
New-Item -ItemType Directory -Force $destino | Out-Null
Copy-Item (Join-Path $PSScriptRoot 'tema\vitral\*') $destino -Recurse -Force
Write-Output "Tema copiado para $destino"

if (-not $SemSons) {
  $copia = Join-Path $destino 'sons-originais'
  New-Item -ItemType Directory -Force $copia | Out-Null
  $n = 0
  foreach ($novo in Get-ChildItem (Join-Path $PSScriptRoot 'sons') -Filter *.wav) {
    $atual = Join-Path $sons $novo.Name
    if (-not (Test-Path $atual)) { Write-Warning "$($novo.Name) nao existe nesta versao da Steam; pulei."; continue }
    # So guarda o que ainda e da Steam, para nunca gravar um som do tema por cima do original
    $original = Join-Path $copia $novo.Name
    if ((Get-Item $atual).Length -ne $novo.Length) { Write-Warning "$($novo.Name) mudou de tamanho nesta versao da Steam; ela desfaria a troca, entao pulei. Atualize TAM em ferramentas\gerar_sons.py."; continue }
    if ((Get-FileHash $atual).Hash -ne (Get-FileHash $novo.FullName).Hash) {
      $deTema = (Test-Path "$original.tema") -and ((Get-Content "$original.tema") -eq (Get-FileHash $atual).Hash)
      if (-not $deTema) { Copy-Item $atual $original -Force }
      Copy-Item $novo.FullName $atual -Force
    }
    Set-Content "$original.tema" (Get-FileHash $novo.FullName).Hash
    $n++
  }
  Write-Output "$n sons aplicados. Originais em $copia"
}
Write-Output 'Reinicie a Steam (Steam > Sair) para ver o resultado.'
