var cp = require("child_process");
var ps = `
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices = $s.GetInstalledVoices()
foreach ($v in $voices) {
    Write-Host "$($v.VoiceInfo.Name) | $($v.VoiceInfo.Culture) | $($v.VoiceInfo.Gender)"
}
`;
var out = cp.execSync("powershell -NoProfile -Command \"" + ps.replace(/\n/g, "; ") + "\"", { encoding: "utf8" });
console.log("Installed voices:\n" + out);
