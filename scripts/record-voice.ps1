# Records the narrator's clips to public/voice from content/narration.json.
# Windows only: the built-in "David" voice, pitched up with ffmpeg (chipmunk).
# Run after changing the script:  powershell -ExecutionPolicy Bypass -File scripts/record-voice.ps1
$root = Split-Path $PSScriptRoot -Parent
Add-Type -AssemblyName System.Speech
$voice = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice.SelectVoice("Microsoft David Desktop")
$voice.Rate = -2
# spellings the voice pronounces properly
$say = @{ "DysrupIT" = "disrupt I T"; "ITEQs" = "I tecks"; "VeriFund" = "Very Fund" }
foreach ($part in (Get-Content "$root/content/narration.json" -Raw | ConvertFrom-Json)) {
  $text = $part.lines -join " "
  foreach ($word in $say.Keys) { $text = $text.Replace($word, $say[$word]) }
  $wav = Join-Path $env:TEMP "narrator-$($part.id).wav"
  $voice.SetOutputToWaveFile($wav); $voice.Speak($text); $voice.SetOutputToNull()
  ffmpeg -y -loglevel error -i $wav -af "aresample=22050,asetrate=22050*1.55,aresample=44100,atempo=0.82" -ac 1 -b:a 56k "$root/public/voice/$($part.id).mp3"
  Remove-Item $wav
}
$voice.Dispose()
