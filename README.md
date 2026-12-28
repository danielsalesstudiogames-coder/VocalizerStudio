# Vocalizer Studio

Electron piano-roll editor with local UTAU voicebank import, voicebank recording/creation and in-app sample playback.

## Run

`git pull origin main`
`npm install`
`npm start`

## Create a voicebank

1. Open **Create Voicebank** and enter the bank name and author.
2. Choose a starter reclist (Japanese CV, vowels, or custom aliases).
3. Select an alias, allow microphone access, and record the syllable.
4. Finish each recording; repeat for every alias.
5. Choose **Create Voicebank Folder** and select a destination.

Vocalizer exports one PCM WAV per recording, plus `oto.ini`, `character.txt` and `readme.txt`. The generated OTO values start at zero as a template. They must be tuned (offset, consonant, cutoff, preutterance and overlap) before the bank will work well in a UTAU-compatible synthesizer. The recording feature does not upload audio.

## Import an existing bank

Use **Import Existing Bank** and choose the extracted voicebank folder containing `oto.ini` and its WAV samples. Enter the exact alias in a piano-roll note lyric to preview that sample.

## Playback

Play and Preview use the in-app Web Audio transport. Stop cancels currently playing and scheduled audio sources, is safe to press repeatedly, and can be followed by another playback.

## Current limitations

This is a sample-based UTAU starter, not a full OpenUtau/WORLDLINE-R engine. It does not yet provide automatic phonemization, VCV/CVVC transition logic, automatic OTO analysis, pitch-preserving time stretch, multipitch subbanks, vibrato or full resampler behavior. The voicebank creator records aliases and creates the UTAU folder structure; it does not automatically create a fully tuned or production-ready voicebank. Exact aliases work best.

No voicebanks are bundled. Respect the voicebank creator's usage terms. See the [UTAU installation guide](https://utau.us/install.html) and [OpenUtau voicebank development guide](https://openutau.com/Voicebank-development/).

The setup guide UI is an original design inspired by the step-by-step structure of UTAU installation tutorials; it does not copy their images or page layout.
