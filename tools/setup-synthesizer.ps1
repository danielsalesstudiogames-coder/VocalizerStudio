$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$tools = Join-Path $root 'tools'
$engine = Join-Path $tools 'openutau-mcp'
New-Item -ItemType Directory -Force -Path $tools | Out-Null
if (-not (Test-Path (Join-Path $engine '.git'))) {
  if (Test-Path $engine) { Remove-Item $engine -Recurse -Force }
  git clone --recurse-submodules https://github.com/r3coder/openutau-mcp.git $engine
  if ($LASTEXITCODE -ne 0) { throw 'Falha ao baixar o motor OpenUtau. Verifique se o Git está instalado.' }
} else {
  git -C $engine submodule update --init --depth 1
  if ($LASTEXITCODE -ne 0) { throw 'Falha ao atualizar o código OpenUtau.' }
}
$sdk = (& dotnet --list-sdks) -join [Environment]::NewLine
if ($sdk -notmatch '(^|\r?\n)10\.') { throw '.NET 10 SDK não encontrado. Confirme com: dotnet --list-sdks' }
Push-Location $engine
try {
  powershell -ExecutionPolicy Bypass -File .\setup.ps1 -Out .\bin
  if ($LASTEXITCODE -ne 0) { throw 'A compilação do motor falhou.' }
} finally { Pop-Location }
Write-Host 'Motor de síntese instalado em tools\openutau-mcp\bin\ou-render.exe' -ForegroundColor Green
Write-Host 'Instale também OpenUtau e a voicebank Teto em Documents\OpenUtau\Singers.' -ForegroundColor Yellow
