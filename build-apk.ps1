# Builds Paternoster.apk. Run in PowerShell from this folder:
#   powershell -ExecutionPolicy Bypass -File .\build-apk.ps1
# Needs Node.js 20+ and Android Studio (for its JDK and Android SDK).
# Optional: -SkipAudio to rebuild without calling ElevenLabs/Azure.
param([switch]$SkipAudio, [string]$Voice = "")
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Need($cmd, $hint) { if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { throw "$cmd not found. $hint" } }
Need node "Install Node.js LTS from nodejs.org, then open a new PowerShell window."

# JDK: Android Studio ships one (jbr).
if (-not $env:JAVA_HOME -or -not (Test-Path "$env:JAVA_HOME\bin\java.exe")) {
  $jbr = @("$env:ProgramFiles\Android\Android Studio\jbr", "$env:LOCALAPPDATA\Programs\Android Studio\jbr") | Where-Object { Test-Path "$_\bin\java.exe" } | Select-Object -First 1
  if (-not $jbr) { throw "No JDK found. Install Android Studio (it includes one), or set JAVA_HOME to a JDK 21." }
  $env:JAVA_HOME = $jbr
}
# Android SDK
$sdk = @($env:ANDROID_HOME, $env:ANDROID_SDK_ROOT, "$env:LOCALAPPDATA\Android\Sdk") | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $sdk) { throw "No Android SDK found. Open Android Studio once and let it install the SDK." }
Write-Host "JDK: $env:JAVA_HOME`nSDK: $sdk"

npm install --no-audit --no-fund
if ($LASTEXITCODE) { throw "npm install failed." }

if (-not $SkipAudio) {
  if (-not $env:ELEVENLABS_API_KEY) {
    $sec = Read-Host "ElevenLabs API key (Enter to skip)" -AsSecureString
    $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
    if ($plain) { $env:ELEVENLABS_API_KEY = $plain }
  }
  if (-not $env:AZURE_SPEECH_KEY) {
    $az = Read-Host "Azure Speech key for Cantonese (Enter to skip; the phone voice is used instead)" -AsSecureString
    $azp = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($az))
    if ($azp) { $env:AZURE_SPEECH_KEY = $azp; $env:AZURE_SPEECH_REGION = Read-Host "Azure region (e.g. westeurope)" }
  }
  if ($Voice) { node scripts/make-audio.mjs $Voice } else { node scripts/make-audio.mjs }
  if ($LASTEXITCODE -eq 1) { throw "Audio generation stopped. See the message above." }
  if ($LASTEXITCODE -eq 2) { Write-Warning "Some clips failed. Run the script again to retry them; the app falls back to the phone voice for those." }
}

if (-not (Test-Path android)) { npx cap add android; if ($LASTEXITCODE) { throw "cap add android failed." } }
npx cap sync android
if ($LASTEXITCODE) { throw "cap sync failed." }
Set-Content -Path android\local.properties -Value ("sdk.dir=" + ($sdk -replace '\\', '\\\\')) -Encoding ascii

Push-Location android
.\gradlew.bat assembleDebug
$code = $LASTEXITCODE
Pop-Location
if ($code) { throw "Gradle build failed. Open the android folder in Android Studio to see the details." }

Copy-Item android\app\build\outputs\apk\debug\app-debug.apk .\Paternoster.apk -Force
Write-Host "`nBuilt $(Resolve-Path .\Paternoster.apk)" -ForegroundColor Green
Write-Host "Copy it to your phone and open it (allow installs from unknown sources), or run: adb install -r Paternoster.apk"
