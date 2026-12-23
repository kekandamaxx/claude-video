// Edit decision list for the UMPSA post-game debrief: nine iPhone clips (IMG_7299-7309,
// 30 Aug 2026) joined into one "reel" by scripts/debrief/prepare.sh, so the engine sees
// a single source. Times below are seconds inside each original clip; `clip` maps them
// onto the reel.
//
// Story: hook (comeback is hard) -> why (we chased their pace, 5-1) -> the fix (patience,
// one by one) -> accepting the loss -> the road to the final -> reset -> huddle.
// Cut points sit on measured speech onsets (denoised audio, 20 ms windows), not on ASR times.
import {createEdl, FPS, SegmentDef, Visual} from '../../lib/edl';

/** First reel frame of each clip, and the source second that frame shows. */
export const CLIPS = {
	a: {file: 'IMG_7300', frame: 0, t0: 0},
	b: {file: 'IMG_7301', frame: 450, t0: 0},
	c: {file: 'IMG_7302', frame: 1320, t0: 0},
	d: {file: 'IMG_7303', frame: 1914, t0: 0},
	e: {file: 'IMG_7304', frame: 2634, t0: 0},
	f: {file: 'IMG_7305', frame: 2994, t0: 0},
	g: {file: 'IMG_7308', frame: 3354, t0: 0},
	h: {file: 'IMG_7309', frame: 4014, t0: 40},
	sHud: {file: 'IMG_7309 (half speed)', frame: 4435, t0: 0},
	sPat: {file: 'IMG_7299 (half speed)', frame: 4579, t0: 0},
} as const;
type ClipId = keyof typeof CLIPS;
const reel = (c: ClipId, t: number) => CLIPS[c].frame / FPS + t - CLIPS[c].t0;

type W = [text: string, start: number, end: number];
type Def = Omit<SegmentDef, 'srcStart' | 'srcEnd' | 'visual'> & {
	clip: ClipId;
	a: number;
	b: number;
	/** Picture from another clip of the reel. */
	pic?: [ClipId, number];
	/** Caption chunks: each inner array is one caption. */
	say?: W[][];
};

// Caption centre lines, picked per shot from the measured face boxes (scripts/debrief/caption_bands.py).
const LOW = 1330; // over the seated players' backs
const HIGH = 755; // between the graphics and the heads
const CHEST = 868; // across the coaches' shirts, under their faces

const DEFS: Def[] = [
	// ---- HOOK
	{id: 'hook', clip: 'b', a: 10.78, b: 13.22, zoomFrom: 1.5, zoomTo: 1.66, zoomOriginX: 760, zoomOriginY: 800, captionY: LOW, note: 'HOOK: "So bila kita nak buat comeback ni... susah."',
		say: [[['SO', 10.8, 10.98], ['BILA', 10.98, 11.1], ['KITA', 11.1, 11.24], ['NAK', 11.24, 11.38]], [['BUAT', 11.38, 11.5], ['COMEBACK', 11.5, 11.8], ['NI', 11.8, 12.1]], [['SUSAH', 12.84, 13.16]]]},
	// ---- WHY
	{id: 'ikut', clip: 'b', a: 3.56, b: 6.66, zoomFrom: 1.25, zoomTo: 1.3, zoomOriginX: 760, zoomOriginY: 820, captionY: 1352, note: '"Kita nak ikut dia main. Sebab dia nak main laju, kita nak ikut laju."',
		say: [[['KITA', 3.6, 3.72], ['NAK', 3.76, 3.92], ['IKUT', 3.92, 4.1], ['DIA', 4.12, 4.26], ['MAIN', 4.28, 4.7]], [['SEBAB', 4.9, 5.04], ['DIA', 5.04, 5.18], ['NAK', 5.18, 5.34], ['MAIN', 5.34, 5.52], ['LAJU', 5.52, 5.8]], [['KITA', 5.82, 5.94], ['NAK', 5.94, 6.06], ['IKUT', 6.06, 6.22], ['LAJU', 6.22, 6.6]]]},
	{id: 'bila', clip: 'b', a: 7.48, b: 8.98, zoomFrom: 1.7, zoomTo: 1.75, zoomOriginX: 60, zoomOriginY: 1120, captionY: LOW, cut: 'clean', pic: ['e', 4.6], note: '"So bila kita ikut dia laju," over players listening',
		say: [[['SO', 7.5, 7.62], ['BILA', 7.62, 7.76], ['KITA', 7.76, 7.96], ['IKUT', 7.98, 8.2], ['DIA', 8.2, 8.32], ['LAJU', 8.32, 8.9]]]},
	{id: 'limasatu', clip: 'b', a: 9.44, b: 10.42, zoomFrom: 1.55, zoomTo: 1.6, zoomOriginX: 760, zoomOriginY: 800, captionY: LOW, note: '"kita kena 5-1 tu."',
		say: [[['KITA', 9.48, 9.58], ['KENA', 9.58, 9.74], ['5-1', 9.76, 10.12], ['TU', 10.14, 10.36]]]},
	// ---- THE FIX
	{id: 'sabar', clip: 'b', a: 15.1, b: 17.0, zoomFrom: 1.25, zoomTo: 1.4, zoomOriginX: 760, zoomOriginY: 800, captionY: LOW, cut: 'punch', note: '"Kita kena sabar. Dah cakap banyak kali dah."',
		say: [[['KITA', 15.14, 15.3], ['KENA', 15.3, 15.5], ['SABAR', 15.5, 15.9]], [['DAH', 15.94, 16.1], ['CAKAP', 16.12, 16.44], ['BANYAK', 16.46, 16.6], ['KALI', 16.6, 16.76], ['DAH', 16.78, 16.96]]]},
	{id: 'tinggal', clip: 'b', a: 17.66, b: 19.62, zoomFrom: 1.0, zoomTo: 1.06, zoomOriginX: 760, zoomOriginY: 820, captionY: LOW, cut: 'clean', note: '"Kalau kita kena tinggal 3-4 biji ni,"',
		say: [[['KALAU', 17.7, 18.0], ['KITA', 18.02, 18.28], ['KENA', 18.3, 18.5], ['TINGGAL', 18.52, 18.78]], [['3-4', 18.78, 19.1], ['BIJI', 19.1, 19.42], ['NI', 19.44, 19.6]]]},
	{id: 'tamak', clip: 'b', a: 19.62, b: 21.12, zoomFrom: 1.35, zoomTo: 1.4, zoomOriginX: 860, zoomOriginY: 900, captionY: HIGH, cut: 'clean', pic: ['d', 12.0], note: '"kita tak boleh tamak nak main laju." over the wide side angle',
		say: [[['KITA', 19.62, 19.8], ['TAK', 19.8, 19.98], ['BOLEH', 19.98, 20.08], ['TAMAK', 20.08, 20.42]], [['NAK', 20.42, 20.54], ['MAIN', 20.54, 20.78], ['LAJU', 20.78, 21.1]]]},
	{id: 'satu', clip: 'b', a: 21.12, b: 23.42, zoomFrom: 1.5, zoomTo: 1.6, zoomOriginX: 760, zoomOriginY: 800, captionY: LOW, cut: 'punch', note: '"Kita kena ambil satu, satu, satu."',
		say: [[['KITA', 21.14, 21.22], ['KENA', 21.22, 21.38], ['AMBIL', 21.38, 21.54]], [['SATU', 21.54, 21.9], ['SATU', 22.42, 22.72], ['SATU', 22.98, 23.34]]]},
	{id: 'tahan', clip: 'b', a: 23.8, b: 25.04, zoomFrom: 1.2, zoomTo: 1.24, zoomOriginX: 760, zoomOriginY: 800, captionY: LOW, cut: 'clean', note: '"Dapat gol sebiji, tahan."',
		say: [[['DAPAT', 23.86, 24.02], ['GOL', 24.02, 24.18], ['SEBIJI', 24.18, 24.48], ['TAHAN', 24.52, 24.98]]]},
	{id: 'lagi', clip: 'b', a: 25.8, b: 28.84, zoomFrom: 1.1, zoomTo: 1.2, zoomOriginX: 760, zoomOriginY: 800, captionY: 1345, cut: 'clean', note: '"Lepas tu sangkut, pergi lagi, tahan, ambil satu."',
		say: [[['LEPAS', 25.84, 26.0], ['TU', 26.0, 26.2], ['SANGKUT', 26.36, 26.8]], [['PERGI', 26.96, 27.2], ['LAGI', 27.2, 27.52]], [['TAHAN', 27.76, 28.0], ['AMBIL', 28.02, 28.26], ['SATU', 28.28, 28.8]]]},
	{id: 'confident', clip: 'c', a: 4.3, b: 7.2, zoomFrom: 1.35, zoomTo: 1.5, zoomOriginX: 600, zoomOriginY: 850, captionY: LOW, note: '"Kalau rasa confident, you must come out."',
		say: [[['KALAU', 4.34, 4.56], ['RASA', 4.56, 4.84], ['CONFIDENT', 5.04, 5.4]], [['YOU', 5.64, 5.9], ['MUST', 6.4, 6.62], ['COME', 6.62, 6.82], ['OUT', 6.82, 7.16]]]},
	{id: 'tunggu', clip: 'c', a: 8.52, b: 9.26, zoomFrom: 1.5, zoomTo: 1.56, zoomOriginX: 600, zoomOriginY: 850, captionY: LOW, cut: 'clean', note: '"Jangan tunggu."',
		say: [[['JANGAN', 8.56, 8.82], ['TUNGGU', 8.82, 9.22]]]},
	// ---- ACCEPT
	{id: 'training', clip: 'a', a: 10.7, b: 14.98, zoomFrom: 1.0, zoomTo: 1.07, zoomOriginX: 420, zoomOriginY: 800, captionY: 690, note: '"Kita training 3 session, 24 session pun, kalau nak kalah, kalah." (middle words to confirm)',
		say: [[['KITA', 10.74, 10.98], ['TRAINING', 11.0, 11.6], ['3', 11.66, 11.86], ['SESSION', 11.86, 12.24]], [['24', 12.3, 12.72], ['SESSION', 12.74, 13.22], ['PUN', 13.24, 13.42]], [['KALAU', 13.9, 14.16], ['NAK', 14.16, 14.28], ['KALAH', 14.28, 14.54], ['KALAH', 14.6, 14.94]]]},
	{id: 'best', clip: 'a', a: 6.56, b: 7.7, zoomFrom: 1.0, zoomTo: 1.05, zoomOriginX: 420, zoomOriginY: 800, captionY: LOW, cut: 'clean', pic: ['sPat', 1.2], note: '"We have tried our best." over the hand on the shoulder, half speed',
		say: [[['WE', 6.6, 6.68], ['HAVE', 6.68, 6.8], ['TRIED', 6.8, 7.0], ['OUR', 7.0, 7.12], ['BEST', 7.12, 7.6]]]},
	{id: 'nothing', clip: 'a', a: 8.12, b: 9.52, zoomFrom: 1.05, zoomTo: 1.1, zoomOriginX: 420, zoomOriginY: 800, captionY: LOW, cut: 'clean', pic: ['sPat', 2.34], note: '"There\'s nothing we can do about it." the slow shot runs on',
		say: [[["THERE'S", 8.18, 8.34], ['NOTHING', 8.34, 8.54], ['WE', 8.54, 8.62], ['CAN', 8.62, 8.74]], [['DO', 8.74, 8.92], ['ABOUT', 8.92, 9.1], ['IT', 9.1, 9.44]]]},
	// ---- THE ROAD
	{id: 'belum', clip: 'd', a: 0.6, b: 2.28, zoomFrom: 1.45, zoomTo: 1.55, zoomOriginX: 860, zoomOriginY: 900, captionY: HIGH, note: '"Nak kata final ni? Belum lagi." (ASR heard "kota final")',
		say: [[['NAK', 0.64, 0.8], ['KATA', 0.8, 1.04], ['FINAL', 1.06, 1.38], ['NI', 1.4, 1.66]], [['BELUM', 1.7, 1.96], ['LAGI', 1.96, 2.24]]]},
	{id: 'knockout', clip: 'd', a: 3.76, b: 5.0, zoomFrom: 1.1, zoomTo: 1.14, zoomOriginX: 860, zoomOriginY: 900, captionY: HIGH, cut: 'clean', note: '"Kita ada knockout round lagi."',
		say: [[['KITA', 3.8, 3.92], ['ADA', 3.92, 4.04], ['KNOCKOUT', 4.04, 4.38], ['ROUND', 4.38, 4.56], ['LAGI', 4.56, 4.94]]]},
	{id: 'jauh', clip: 'd', a: 5.42, b: 6.56, zoomFrom: 1.5, zoomTo: 1.55, zoomOriginX: 860, zoomOriginY: 900, captionY: HIGH, cut: 'clean', note: '"Jauh lagi perjalanan kita."',
		say: [[['JAUH', 5.46, 5.68], ['LAGI', 5.68, 5.8], ['PERJALANAN', 5.8, 6.2], ['KITA', 6.2, 6.5]]]},
	{id: 'penat', clip: 'd', a: 19.02, b: 21.7, zoomFrom: 1.5, zoomTo: 1.6, zoomOriginX: 820, zoomOriginY: 1050, captionY: 932, cut: 'clean', pic: ['a', 7.8], note: '"Makin penat. Sebabnya kita kena main pula lagi besok." over players with their heads down',
		say: [[['MAKIN', 19.08, 19.3], ['PENAT', 19.32, 19.6]], [['SEBABNYA', 19.86, 20.2], ['KITA', 20.22, 20.48], ['KENA', 20.48, 20.64]], [['MAIN', 20.64, 20.86], ['PULA', 20.86, 21.02], ['LAGI', 21.02, 21.2], ['BESOK', 21.2, 21.64]]]},
	{id: 'target', clip: 'f', a: 2.26, b: 4.44, zoomFrom: 1.0, zoomTo: 1.12, zoomOriginX: 660, zoomOriginY: 850, captionY: 740, note: '"So kita target... final ni."',
		say: [[['SO', 2.3, 2.42], ['KITA', 2.42, 2.54], ['TARGET', 2.54, 3.0]], [['FINAL', 3.68, 4.0], ['NI', 4.0, 4.36]]]},
	{id: 'jalan', clip: 'f', a: 5.2, b: 6.36, zoomFrom: 1.0, zoomTo: 1.0, zoomOriginY: 1100, captionY: 740, cut: 'clean', note: '"Masih ada lagi jalan." the camera pans over the team',
		say: [[['MASIH', 5.24, 5.44], ['ADA', 5.44, 5.6], ['LAGI', 5.6, 5.82], ['JALAN', 5.82, 6.3]]]},
	{id: 'final', clip: 'f', a: 7.36, b: 9.94, zoomFrom: 1.0, zoomTo: 1.05, zoomOriginY: 1100, captionY: 740, cut: 'clean', note: '"Kalau terlepas kita di final, tahun ni pun kita boleh di final."',
		say: [[['KALAU', 7.4, 7.52], ['TERLEPAS', 7.54, 7.88], ['KITA', 7.9, 8.04]], [['DI', 8.06, 8.24], ['FINAL', 8.26, 8.54]], [['TAHUN', 8.62, 8.86], ['NI', 8.88, 9.0], ['PUN', 9.0, 9.08], ['KITA', 9.1, 9.28]], [['BOLEH', 9.28, 9.42], ['DI', 9.42, 9.52], ['FINAL', 9.52, 9.88]]]},
	// ---- RESET
	{id: 'kenareset', clip: 'c', a: 17.48, b: 18.74, zoomFrom: 1.3, zoomTo: 1.45, zoomOriginX: 600, zoomOriginY: 850, captionY: 1345, note: '"Kita kena reset."',
		say: [[['KITA', 17.54, 17.7], ['KENA', 17.7, 17.9], ['RESET', 17.92, 18.68]]]},
	{id: 'reset', clip: 'g', a: 19.68, b: 20.88, zoomFrom: 1.0, zoomTo: 1.2, zoomOriginX: 640, zoomOriginY: 760, captionY: LOW, note: '"Reset, reset, reset, reset."',
		say: [[['RESET', 19.72, 19.98], ['RESET', 19.98, 20.2], ['RESET', 20.24, 20.48], ['RESET', 20.5, 20.84]]]},
	{id: 'relax', clip: 'g', a: 9.04, b: 9.96, zoomFrom: 1.0, zoomTo: 1.05, zoomOriginX: 640, zoomOriginY: 760, captionY: CHEST, cut: 'clean', note: '"Relax. Settle down."',
		say: [[['RELAX', 9.08, 9.34]], [['SETTLE', 9.36, 9.5], ['DOWN', 9.52, 9.9]]]},
	{id: 'makan', clip: 'g', a: 10.96, b: 11.94, zoomFrom: 1.2, zoomTo: 1.24, zoomOriginX: 640, zoomOriginY: 760, captionY: CHEST, cut: 'clean', note: '"Nanti kita pergi makan."',
		say: [[['NANTI', 11.0, 11.14], ['KITA', 11.16, 11.26]], [['PERGI', 11.28, 11.5], ['MAKAN', 11.52, 11.88]]]},
	{id: 'lapar', clip: 'g', a: 14.92, b: 16.0, zoomFrom: 1.0, zoomTo: 1.04, zoomOriginX: 640, zoomOriginY: 760, captionY: CHEST, cut: 'clean', note: '"Semua berlapar kan?"',
		say: [[['SEMUA', 14.94, 15.18]], [['BERLAPAR', 15.2, 15.6], ['KAN', 15.62, 15.96]]]},
	// ---- HUDDLE (the chant is left uncaptioned on purpose)
	{id: 'huddle', clip: 'h', a: 45.6, b: 51.24, zoomFrom: 1.0, zoomTo: 1.12, zoomOriginY: 900, note: 'Huddle: "ready", first shout, a second of silence, the roar', say: []},
	{id: 'slow', clip: 'sHud', a: 0.5, b: 1.1, zoomFrom: 1.12, zoomTo: 1.14, zoomOriginY: 900, cut: 'clean', voice: false, note: 'Half-speed huddle; its last frame holds under the end card'},
];

const visual = (p?: [ClipId, number]): Visual | undefined => (p ? {kind: 'reel', srcStart: reel(p[0], p[1])} : undefined);

export const EDL = createEdl({
	defs: DEFS.map(({clip, a, b, pic, say: _say, ...d}) => ({...d, srcStart: reel(clip, a), srcEnd: reel(clip, b), visual: visual(pic)})),
	transcript: {segments: DEFS.flatMap((d) => (d.say ?? []).map((c) => ({words: c.map(([w, s, e]) => ({w, s: reel(d.clip, s), e: reel(d.clip, e)}))})))},
	outroFrames: 78,
});

/** Output frame of a moment given in the segment's own clip time. */
export const at = (id: string, t: number) => {
	const d = DEFS.find((x) => x.id === id);
	if (!d) throw new Error(`unknown segment ${id}`);
	return EDL.at(id, reel(d.clip, t));
};
