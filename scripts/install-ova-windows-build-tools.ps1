$ErrorActionPreference = 'Stop'
$downloads = Join-Path $env:LOCALAPPDATA 'GuardianesDigitales\toolchain-downloads'
$installer = Join-Path $downloads 'vs_BuildTools.exe'
New-Item -ItemType Directory -Force -Path $downloads | Out-Null
if (-not (Test-Path -LiteralPath $installer)) {
    Invoke-WebRequest -UseBasicParsing 'https://aka.ms/vs/17/release/vs_BuildTools.exe' -OutFile $installer
}
$signature = Get-AuthenticodeSignature -LiteralPath $installer
if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'O=Microsoft Corporation,') {
    throw 'El instalador no tiene una firma valida de Microsoft. No se ejecutara.'
}
Write-Host 'Windows solicitara permisos de administrador para instalar C++ y Windows SDK.'
Write-Host 'No reinicia el equipo automaticamente. Puede tardar varios minutos.'
$process = Start-Process -FilePath $installer -ArgumentList '--passive', '--wait', '--norestart', '--add', 'Microsoft.VisualStudio.Workload.VCTools', '--includeRecommended' -Verb RunAs -Wait -PassThru
if ($process.ExitCode -notin 0, 3010) { throw "La instalacion termino con codigo $($process.ExitCode)." }
if ($process.ExitCode -eq 3010) { Write-Host 'Instalacion terminada; Windows solicita reiniciar cuando puedas.' }
else { Write-Host 'Herramientas C++ instaladas. Ya puedes volver a Codex para compilar el EXE.' }
