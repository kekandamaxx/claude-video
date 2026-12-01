// Where the HyperFrames pieces sit on the output timeline (frames) and the word
// onsets inside them. scripts/trio_hf.ts renders them with these timings;
// Graphics.tsx places the rendered WebMs at `from`.
import {EDL} from './edl';
import {OFF} from './edl';

const {at, seg, segEnd} = EDL;
const a = (t: number) => t + OFF.c6011;
const gol = seg('gol').outFrom;
const pist = seg('piston').outFrom;
const goalFrom = seg('goal').outFrom;
// The end card comes in once the goal celebration is under way (6015 at 9.7 s).
const card = at('goal', 9.7 + OFF.c6015);

export const HF = {
	clock: {from: gol, len: segEnd('gol') - gol + 6, satu: at('gol', a(3.06)) - gol, lima: at('gol', a(3.8)) - gol},
	piston: {
		from: pist,
		len: segEnd('inout') - pist,
		piston: at('piston', a(6.1)) - pist,
		beats: [8.36, 8.86, 9.28, 9.7, 10.06, 10.4].map((t) => at('inout', a(t)) - pist),
		tarik: at('inout', a(11.24)) - pist,
	},
	goal: goalFrom,
	endcard: {from: card, len: EDL.totalFrames - card},
};
