// Edit decision list for the "base before turn" drill: IMG_7569, IMG_7570, IMG_7571 (21 Aug 2026)
// joined into one reel by scripts/base/prepare_video.sh, plus a half-speed copy of IMG_7571.
// Times below are seconds inside the original clip.
//
// Story: hook (no base, no turn) -> why -> pass and read the defender -> the footwork ->
// everything together at half speed -> the goal.
import {createEdl, FPS, SegmentDef} from '../../lib/edl';

/** First reel frame of each clip, the source second it shows, and its speed. */
export const CLIPS = {
	a: {file: 'IMG_7569', frame: 0, t0: 0, slow: 1},
	b: {file: 'IMG_7570', frame: 717, t0: 0, slow: 1},
	c: {file: 'IMG_7571', frame: 1110, t0: 0, slow: 1},
	s: {file: 'IMG_7571 (half speed)', frame: 1504, t0: 9.4, slow: 2},
} as const;
type ClipId = keyof typeof CLIPS;
const reel = (c: ClipId, t: number) => CLIPS[c].frame / FPS + (t - CLIPS[c].t0) * CLIPS[c].slow;

/** Virtual camera of one segment. Widths and points are source pixels (720x1280). */
export type Cam = {
	/** Crop width at the start and end of the segment. */
	w: [number, number];
	/** Canvas y of the top of the coach's head (or of `to`). */
	ay?: number;
	/** Horizontal offset of the coach from the frame centre, canvas px. */
	dx?: number;
	/** Leave the coach and settle on this point ([x, y], source px) over `over` frames; 0 = there from the start. */
	to?: [x: number, y: number];
	over?: number;
};

type W = [text: string, start: number, end: number];
type Def = Omit<SegmentDef, 'srcStart' | 'srcEnd' | 'visual' | 'zoomFrom' | 'zoomTo'> & {clip: ClipId; a: number; b: number; cam: Cam; say?: W[][]};

export const DEFS: Def[] = [
	{id: 'hook', clip: 'a', a: 6.34, b: 7.54, cam: {w: [318, 298], ay: 735}, note: 'HOOK: "Takde base, tak boleh turn." (on-screen title instead of captions)',
		say: [[['TAKDE', 6.38, 6.62], ['BASE', 6.64, 6.9]], [['TAK', 6.92, 7.04], ['BOLEH', 7.04, 7.2], ['TURN', 7.28, 7.5]]]},
	{id: 'kilas', clip: 'b', a: 8.5, b: 9.7, cam: {w: [390, 350], ay: 730}, voice: false, note: 'What a turn looks like: the coach spins past two defenders at full speed'},
	{id: 'base1', clip: 'a', a: 3.76, b: 5.58, cam: {w: [360, 318], ay: 730}, cut: 'punch', note: '"Sebab handball ni, apa pun, ni base." He opens his feet on "base"',
		say: [[['SEBAB', 3.8, 4.04], ['HANDBALL', 4.06, 4.34], ['NI', 4.34, 4.42]], [['APA', 4.42, 4.56], ['PUN', 4.56, 4.72]], [['NI', 4.84, 5.0], ['BASE', 5.1, 5.34]]]},
	{id: 'base2', clip: 'a', a: 5.58, b: 6.34, cam: {w: [296, 288], ay: 725}, cut: 'punch', note: '"Ni, ni base." He drops his weight',
		say: [[['NI', 5.64, 5.8], ['NI', 5.84, 6.0], ['BASE', 6.06, 6.28]]]},
	{id: 'pass', clip: 'a', a: 17.36, b: 18.86, cam: {w: [420, 370], ay: 735}, note: '"Passing lah." He takes the pass and drives past the first dummy',
		say: [[['PASSING', 18.2, 18.52], ['LAH', 18.52, 18.76]]]},
	{id: 'pilih', clip: 'a', a: 19.36, b: 22.2, cam: {w: [380, 326], ay: 728}, cut: 'punch', note: '"Tak nak, sini kan. Sana boleh, sini boleh. Okey?"',
		say: [[['TAK', 19.38, 19.54], ['NAK', 19.54, 19.74]], [['SINI', 20.06, 20.26], ['KAN', 20.26, 20.44]], [['SANA', 20.5, 20.98], ['BOLEH', 21.02, 21.3]], [['SINI', 21.36, 21.64], ['BOLEH', 21.64, 21.92]], [['OKEY', 21.94, 22.16]]]},
	{id: 'tata', clip: 'c', a: 0.1, b: 1.8, cam: {w: [390, 350], ay: 722}, note: '"Ta-ta, masuk sini." Two quick steps, then past the defender',
		say: [[['TA-TA', 0.5, 0.92]], [['MASUK', 0.96, 1.26], ['SINI', 1.28, 1.52]]]},
	{id: 'kalau', clip: 'c', a: 2.56, b: 3.98, cam: {w: [356, 334], ay: 722}, cut: 'punch', note: '"Kalau ta-ta, masuk sini." (the echo "masuk sini" is cut)',
		say: [[['KALAU', 2.62, 3.0], ['TA-TA', 3.04, 3.36]], [['MASUK', 3.42, 3.64], ['SINI', 3.66, 3.88]]]},
	{id: 'fake', clip: 'c', a: 9.0, b: 9.6, cam: {w: [420, 370], ay: 730}, voice: false, note: 'All together: the fake, full speed'},
	{id: 'slow', clip: 's', a: 9.6, b: 10.5, cam: {w: [370, 322], ay: 728}, voice: false, cut: 'clean', note: 'Half speed: drops into the base, turns past the defender'},
	{id: 'shoot', clip: 'c', a: 10.5, b: 12.07, cam: {w: [322, 560], ay: 780, to: [300, 772], over: 18}, voice: false, cut: 'clean', note: 'Full speed again: the shot'},
	{id: 'gol', clip: 's', a: 11.98, b: 12.42, cam: {w: [270, 236], ay: 800, to: [128, 772], over: 0}, voice: false, note: 'GOAL: close on the net as it bulges'},
	{id: 'tamat', clip: 's', a: 12.42, b: 13.05, cam: {w: [390, 360], ay: 745}, voice: false, cut: 'punch', note: 'The coach walks off under the end card'},
];

export const EDL = createEdl({
	defs: DEFS.map(({clip, a, b, say: _say, cam: _cam, ...d}) => ({...d, zoomFrom: 1, zoomTo: 1, srcStart: reel(clip, a), srcEnd: reel(clip, b)})),
	transcript: {segments: DEFS.flatMap((d) => (d.say ?? []).map((c) => ({words: c.map(([w, s, e]) => ({w, s: reel(d.clip, s), e: reel(d.clip, e)}))})))},
	outroFrames: 30,
});

/** Output frame of a moment given in the segment's own clip time. */
export const at = (id: string, t: number) => {
	const d = DEFS.find((x) => x.id === id);
	if (!d) throw new Error(`unknown segment ${id}`);
	return EDL.at(id, reel(d.clip, t));
};
