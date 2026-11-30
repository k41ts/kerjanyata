# Temporary guide narration with the offline Windows voice (replace with the team's own recording).
# Writes public/voice/<id>.wav and public/voice/durations.json
Add-Type -AssemblyName System.Speech
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path $root "public\voice"
New-Item -ItemType Directory -Force $out | Out-Null
$lines = Get-Content (Join-Path $root "src\script.json") -Raw -Encoding utf8 | ConvertFrom-Json
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice("Microsoft Zira Desktop")
$synth.Rate = 1
$durations = @{}
foreach ($l in $lines) {
  $wav = Join-Path $out ($l.id + ".wav")
  $fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(44100, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
  $synth.SetOutputToWaveFile($wav, $fmt)
  # say the product name the way the team does
  $synth.Speak(($l.text -replace "KerjaNyata", "Kerja Nyata" -replace "Dzawq", "Dzawk"))
  $synth.SetOutputToNull()
  $bytes = (Get-Item $wav).Length - 44
  $durations[$l.id] = [math]::Round($bytes / (44100 * 2), 2)
}
$durations | ConvertTo-Json | Set-Content -Encoding utf8 (Join-Path $out "durations.json")
$durations
