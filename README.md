# Vocalizer Studio

Electron desktop editor prototype. Run `npm install` then `npm start`.

Includes a piano-roll note editor, Japanese/Portuguese lyric fields, note mute/delete, project JSON save/open, and an OpenUtau bridge.

## OpenUtau bridge

1. Install OpenUtau separately on Windows.
2. In Vocalizer Studio, click **Connect OpenUtau (.exe)** and select the OpenUtau executable.
3. Create notes and enter lyrics in the piano roll.
4. Click **Export UST + OpenUtau**. The app saves a UST file and attempts to launch OpenUtau with that file.

Install and select a compatible UTAU/OpenUtau voicebank inside OpenUtau. No voicebank or OpenUtau binaries are bundled.

## Important limitations

OpenUtau is launched as a separate application; its synthesis engine is not embedded inside Vocalizer Studio. UST export is a basic bridge and may need adjustment for complex timing, phoneme configuration, voicebank-specific settings, and language-specific lyric conversion. The Preview Tone button only plays a reference tone; it is not sung vocal synthesis. Synthesizer V voice databases are a separate licensed format and are not interchangeable with UTAU banks.
