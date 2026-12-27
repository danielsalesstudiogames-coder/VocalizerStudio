# Vocalizer Studio

Electron desktop editor prototype. Run `npm install` then `npm start`.

Includes a piano-roll note editor, Japanese/Portuguese lyric fields, note mute/delete, project JSON save/open, UST export, and an OpenUtau voice-preview bridge.

## Voice preview

1. Install OpenUtau separately and connect its executable in Vocalizer Studio.
2. Install/select a compatible voicebank inside OpenUtau.
3. Add notes and lyrics, then click **Preview Voice**. Vocalizer writes a temporary UST and opens it in OpenUtau.
4. Press Play inside OpenUtau to hear the selected voicebank. The Vocalizer **Stop** button closes the OpenUtau preview process launched by Vocalizer.

The OpenUtau synthesis engine is not embedded in Vocalizer Studio. No voicebank or OpenUtau binaries are bundled. The basic UST export may need adjustments for phonemes, timing, and language-specific lyric conversion.
