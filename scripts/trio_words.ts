// Dumps every captioned word of TrioEdit (output seconds) for scripts/word_snr_edl.py.
import {EDL} from '../src/edits/trio/edl';
const words = EDL.chunks.flatMap((c) => c.words.map((w) => ({w: w.text, a: w.from / 30, b: w.to / 30})));
console.log(JSON.stringify(words));
