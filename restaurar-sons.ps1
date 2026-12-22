# Devolve os sons originais da Steam guardados pelo instalar.ps1.
param([string]$Steam)
$ErrorActionPreference = 'Stop'
if (-not $Steam) { $Steam = (Get-ItemProperty 'HKCU:\Software\Valve\Steam').SteamPath }
$copia = Join-Path $Steam 'millennium\themes\apple-tv\sons-originais'
if (-not (Test-Path $copia)) { throw "Nao ha sons guardados em $copia." }
$lista = @(Get-ChildItem $copia -Filter *.wav)
$lista | Copy-Item -Destination (Join-Path $Steam 'steamui\sounds') -Force
Write-Output "$($lista.Count) sons originais devolvidos. Reinicie a Steam."
