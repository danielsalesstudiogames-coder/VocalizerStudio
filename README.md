# Vocalizer Studio

Electron piano-roll prototype with in-app UTAU voicebank sample playback.

## Run

`npm install` then `npm start`.

## Load a UTAU voicebank

1. Click **Import Voicebank Folder**.
2. Choose the extracted voicebank root folder. It must contain one or more `oto.ini` files and the referenced audio samples.
3. Select a note and enter its exact oto alias in the lyric field (for example, a Japanese CV/CVVC alias such as あ or か, depending on the bank).
4. Click **Preview Voice** to hear the selected note, or **Play** to play all unmuted notes in the Vocalizer window.

The renderer reads oto.ini aliases, offsets, consonant timing and cutoff values, decodes the referenced WAV/FLAC/OGG samples, transposes samples to the note pitch and schedules them in Web Audio. Playback and Stop are handled inside Vocalizer; Stop is repeatable and cancels scheduled/playing sample nodes.

## Current engine scope — important

This is an initial in-app sample-based UTAU playback engine, not a complete port of OpenUtau's synthesis/render pipeline. It currently uses direct sample playback and basic playback-rate pitch transposition. Full OpenUtau parity still requires its phonemizer/work-graph pipeline, renderer (WORLDLINE-R or Classic), voicebank subbank/prefix-map selection, detailed oto timing/overlap, pitch curves, vibrato, resampling and audio mixing. Multi-syllable Portuguese phonemization is not implemented; exact voicebank aliases work best.

No voicebank is bundled. Install voicebanks separately and respect each bank's license. The OpenUtau project is open source; its engine architecture and APIs are documented at https://openutau.com/ and https://github.com/stakira/OpenUtau.
