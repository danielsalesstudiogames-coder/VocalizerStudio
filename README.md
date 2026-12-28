# Vocalizer Studio

Electron piano-roll vocal editor with an in-app headless OpenUtau synthesis engine.

## Run the app

```powershell
git pull origin main
npm install
npm start
```

## Install the singing engine (one time)

Requirements: Windows x64, Git, and the .NET 10 SDK.

From the repository root, run:

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\setup-synthesizer.ps1
```

This downloads the unofficial `openutau-mcp` headless renderer and its OpenUtau source submodule, then builds `ou-render.exe` locally. It does not open the OpenUtau desktop window. The renderer is a separate open-source project and is not affiliated with OpenUtau.

## Install Kasane Teto UTAU

Download the official Kasane Teto UTAU voicebank from [Kasane Teto's official site](https://kasaneteto.jp/utau/). Extract the voicebank into:

`%USERPROFILE%\Documents\OpenUtau\Singers\`

The renderer reads singers from that OpenUtau data folder. You do not need to keep the OpenUtau editor open. In VocalizerStudio, press the refresh (↻) button beside the singer selector and choose Kasane Teto.

Voicebanks have their own usage terms. Follow the terms provided by the voicebank creator.

## Singing

Enter Japanese lyrics supported by the Teto UTAU bank (hiragana, generally one mora per note), create notes, select Kasane Teto, and press Play or Preview. The app sends note lyrics, pitches, and beat positions to the OpenUtau headless engine, which performs phonemization and synthesis and returns a WAV for playback inside VocalizerStudio.

Current first integration uses 120 BPM and WORLDLINE-R natural-pitch rendering. Notes must be monophonic (no overlapping notes) for the current sing endpoint. Lyrics should match the bank's Japanese phonemizer. Preview renders only the selected note.

## Voicebank creator

The separate Create Voicebank tool records samples and exports WAV, oto.ini, character.txt, and readme.txt. It creates a starter UTAU bank, not a Teto voicebank. Its OTO parameters need tuning before the bank can sing well.

## Important

The Stop button remains the playback stop control. The old sample-rate/pitch playback is no longer used for piano-roll singing. If the engine is missing, run the setup script above. If no singers appear, install the voicebank in the singers folder and refresh the list.
