// Edit decision list for the X-Shark Handball friendly (alumni handball UMPSA 2010-2023).
// Five phone clips concatenated into one source timeline (scripts/prepare_xshark.sh):
//   IMG_5979   0.00- 28.77  pre-game chat with #15        IMG_5990 106.53-120.80  bench, coaching + clapping
//   IMG_5987  28.77- 66.20  first huddle (tactics, chant)  IMG_5991 120.80-158.73  bench, live play, goal at 152.5
//   IMG_5988  66.20-106.53  second circle
// Captions come from the curated transcript (three Whisper passes; only lines at least two agree on).
// Dropped: unclear speech (0-13 s banter, 21-27 s, 32-37 s, 41-44 s, 66-100 s except the bridge, 145-158 s shouts),
// three hallucinated "Terima kasih kerana menonton" lines, repeats ("Biar dia keluar" x2, "Stand by" x5,
// "18 lagi" x2), the 1.3 s pause inside "Ada gantung ... / Ada 1 minit lagi", and dead air between lines.
//
// Layout: every face sits at y 800-1330 (YuNet, faces.json), so graphics live in the top band (y 260-610)
// and captions go BELOW the faces (band ~1230-1430) or ABOVE them (band ~645-800) per segment.
import transcript from './transcript.json';
import {createEdl, SegmentDef} from '../../lib/edl';

const BELOW = 1335;
const ABOVE = 722;
const ABOVE_BENCH = 742; // the bench tip graphic ends at y 560
const BETWEEN = 1035; // gantung shot: ring of faces at y 705-880, a close passer at y >= 1214

const DEFS: SegmentDef[] = [
	{id: 'hook', srcStart: 16.62, srcEnd: 20.72, zoomFrom: 1.04, zoomTo: 1.1, captionY: BELOW, zoomOriginY: 960, note: 'HOOK: "Kau nak main defend, attack, defend, attack ke?" "Saya masuk attack." "Defend orang lain." "Ha, okey."'},
	{id: 'title', srcStart: 4.6, srcEnd: 7.4, voice: false, zoomFrom: 1.0, zoomTo: 1.06, zoomOriginY: 960, note: 'Title stinger (HyperFrames) over the playful shoulder-bump with #15'},
	{id: 'duduk', srcStart: 13.45, srcEnd: 16.42, zoomFrom: 1.02, zoomTo: 1.07, captionY: BELOW, zoomOriginY: 1000, note: '"Duduk depan. Turn. Dapat bola, turn je."'},
	{id: 'walk', srcStart: 22.9, srcEnd: 25.3, voice: false, zoomFrom: 1.0, zoomTo: 1.05, zoomOriginY: 1000, note: 'Bridge: coach walks off to the huddle (speech unclear, music only)'},
	{id: 'h0', srcStart: 28.78, srcEnd: 32.0, zoomFrom: 1.06, zoomTo: 1.1, captionY: BELOW, zoomOriginY: 1000, note: '"Tapi kita banyak berat sini. Kat sana selalu kena tinggal."'},
	{id: 'ha', srcStart: 38.7, srcEnd: 40.6, zoomFrom: 1.1, zoomTo: 1.13, captionY: BELOW, zoomOriginY: 1000, note: '"Jadi kita beratkan sebelah sana."'},
	{id: 'hb', srcStart: 44.38, srcEnd: 45.18, zoomFrom: 1.14, zoomTo: 1.15, captionY: BELOW, zoomOriginY: 1000, note: '"Biar dia keluar." (said twice; the clearer first take)'},
	{id: 'hc', srcStart: 48.8, srcEnd: 52.18, zoomFrom: 1.06, zoomTo: 1.1, captionY: BELOW, zoomOriginY: 1000, note: '"Sebab memang dia kena kat depan, untuk tarik wall tu keluar."'},
	{id: 'hd', srcStart: 54.88, srcEnd: 58.01, zoomFrom: 1.1, zoomTo: 1.13, captionY: BELOW, zoomOriginY: 980, note: '"Kalau dia belakang dia, kita main taktikal biasa."'},
	{id: 'chant', srcStart: 58.01, srcEnd: 62.4, zoomFrom: 1.0, zoomTo: 1.08, zoomOriginY: 980, note: 'Team chant in the ring (natural sound, no captions: words unclear)'},
	{id: 'circle', srcStart: 84.9, srcEnd: 87.3, voice: false, zoomFrom: 1.0, zoomTo: 1.05, zoomOriginY: 1000, note: 'Bridge: second circle (music only)'},
	{id: 'gantung', srcStart: 100.1, srcEnd: 101.42, zoomFrom: 1.04, zoomTo: 1.06, captionY: BETWEEN, zoomOriginY: 1000, note: '"Ada gantung lagi 2 minit tau."'},
	{id: 'gantung2', srcStart: 102.68, srcEnd: 103.58, zoomFrom: 1.07, zoomTo: 1.08, captionY: BETWEEN, zoomOriginY: 1000, note: '"Ada 1 minit lagi." (1.3 s pause cut)'},
	{id: 'bench', srcStart: 106.5, srcEnd: 110.78, zoomFrom: 1.0, zoomTo: 1.06, captionY: ABOVE_BENCH, zoomOriginY: 1180, note: '"Awal sangat lompat. Kau tengok dia lompat, kau dah lompat dah. Kau tengok dia lompat, kau stay dulu."'},
	{id: 'clap', srcStart: 116.5, srcEnd: 118.9, zoomFrom: 1.06, zoomTo: 1.1, zoomOriginY: 1180, note: 'Coach claps (natural sound)'},
	{id: 'gameon', srcStart: 121.0, srcEnd: 124.0, zoomFrom: 1.0, zoomTo: 1.04, zoomOriginY: 1200, note: 'Live play from the bench (natural sound)'},
	{id: 'build', srcStart: 145.6, srcEnd: 152.4, zoomFrom: 1.0, zoomTo: 1.1, zoomOriginY: 1200, note: 'Attack builds; riser into the goal'},
	{id: 'goal', srcStart: 152.4, srcEnd: 155.2, zoomFrom: 1.1, zoomTo: 1.14, zoomOriginY: 1200, note: 'GOAL: referee signals at 152.5, coach claps from 152.9'},
	{id: 'after', srcStart: 155.2, srcEnd: 158.2, zoomFrom: 1.0, zoomTo: 1.05, zoomOriginY: 1180, note: 'Celebration, coach still clapping; frozen under the end card'},
];

export const EDL = createEdl({
	defs: DEFS,
	transcript,
	outroFrames: 120,
});
