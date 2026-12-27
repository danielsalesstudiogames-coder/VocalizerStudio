# Vocalizer Studio

Electron desktop editor prototype. Run `npm install` then `npm start`.

Includes a piano-roll note editor, Japanese/Portuguese lyric fields, note mute/delete, project JSON save/open, UST export, and an OpenUtau setup/preview bridge.

## Automatic OpenUtau setup

On first launch, Vocalizer Studio downloads the official Windows x64 portable OpenUtau package from the project's GitHub Releases and extracts it into the app's user-data folder. You can also press **Download / Install OpenUtau** to retry. No manual executable selection is needed.

OpenUtau requires the matching Microsoft .NET Desktop Runtime for its release. If Windows reports a missing .NET runtime, install the runtime version requested by OpenUtau and restart Vocalizer Studio.

## Voice preview

1. Install/select a compatible voicebank inside OpenUtau.
2. Add notes and lyrics in Vocalizer Studio, then click **Preview Voice**. Vocalizer writes a temporary UST and opens it in OpenUtau.
3. Press Play inside OpenUtau to hear the selected voicebank. Stop in Vocalizer closes the OpenUtau preview process started by Vocalizer.

**Integration boundary:** OpenUtau is downloaded and managed automatically, but its editor and synthesis engine still run as a separate desktop window. The current preview does not render sung audio inside the Vocalizer window. No voicebank is bundled; voicebanks have their own licenses and must be added by the user. UST export is a basic bridge and may need adjustments for phonemes, timing, and language-specific lyric conversion.

OpenUtau is open source under the MIT License. Its copyright and license terms remain with the OpenUtau project.
