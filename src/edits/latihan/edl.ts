// Edit decision list for IMG_4790.mp4 (Google Drive > Video, 143.4 s raw, 720x1280):
// UMPSA Handball training, the coach walks the team through an "attack double pivot".
// Two Whisper large-v3 passes (plain, then with a handball vocabulary prompt) agree on
// every kept line.
//
// Story: cold-open on the rule ("jangan belakang sini... tarik keluar"), then the set-up
// (double pivot, ball flow, the 45, stand outside), then the drill running, the switch,
// and the payoff "kau buka highway untuk dia. Tahan." -> "Silakan" while the play runs.
//
// Dropped: name calling / positioning chatter (0-21 s), "Aku kaki kan juga" (unclear),
// the first take of "Kau sebelah sini" (repeated at 40.3 s), "Tak nak salah" (the two
// passes disagree), "Kau takkan pancing / jalan nak dia bola jump" (low confidence),
// the second "bola flow dulu" (61 s, repeat), "5-45" (unclear), the first "Kau lari sini"
// (repeated at 121 s), the closing player-number roll call, and every pause > 0.3 s.
//
// Faces (YuNet, 5 fps) sit at y 620-1120 throughout, so graphics live in the top band
// (y 260-610) and captions below the faces (y 1150-1410). 'flowgo' is a close-up whose
// face reaches y 450: no top-band graphic runs over it.
import transcript from './transcript.json';
import {createEdl, SegmentDef} from '../../lib/edl';

const O = 900; // zoom pivot on the face band

const DEFS: SegmentDef[] = [
	{id: 'hookA', srcStart: 53.02, srcEnd: 55.14, zoomFrom: 1.1, zoomTo: 1.14, zoomOriginY: O, note: 'HOOK "Kau jangan belakang sini tau."'},
	{id: 'hookB', srcStart: 56.3, srcEnd: 57.94, zoomFrom: 1.0, zoomTo: 1.06, zoomOriginY: O, note: '"Kau kena berdiri di sini. Sebab kita tarik keluar." (0.7 s pause cut)'},
	{id: 'intro', srcStart: 22.58, srcEnd: 26.4, zoomFrom: 1.0, zoomTo: 1.07, zoomOriginY: O, note: '"Yang ni, korang-korang tengok, eh. Ni, kita main attack double pivot."'},
	{id: 'flow', srcStart: 33.98, srcEnd: 34.82, zoomFrom: 1.04, zoomTo: 1.06, zoomOriginY: O, note: '"Bola flow dulu."'},
	{id: 'sebelah', srcStart: 40.2, srcEnd: 41.22, zoomFrom: 1.0, zoomTo: 1.03, zoomOriginY: O, note: '"Kau sebelah sini."'},
	{id: 'empat5', srcStart: 41.84, srcEnd: 43.26, zoomFrom: 1.05, zoomTo: 1.08, zoomOriginY: O, note: '"Sebabnya dia 45." (0.6 s pause cut)'},
	{id: 'luar', srcStart: 44.14, srcEnd: 47.74, zoomFrom: 1.0, zoomTo: 1.08, zoomOriginY: O, note: '"Memang kau masuk, kau duduk dalam, cerita dia. Tapi kau kena berdiri kat luar ni."'},
	{id: 'flowgo', srcStart: 65.68, srcEnd: 67.1, zoomFrom: 1.0, zoomTo: 1.03, zoomOriginY: 700, note: '"Flow, flow, flow. Tengok dulu, tengok dulu." (close-up)'},
	{id: 'run', srcStart: 71.2, srcEnd: 76.6, zoomFrom: 1.0, zoomTo: 1.1, zoomOriginY: O, note: 'drill running, natural sound'},
	{id: 'lagi', srcStart: 81.95, srcEnd: 82.6, zoomFrom: 1.06, zoomTo: 1.1, zoomOriginY: O, note: '"Lagi, lagi, lagi."'},
	{id: 'habis', srcStart: 86.8, srcEnd: 90.62, zoomFrom: 1.0, zoomTo: 1.06, zoomOriginY: O, note: 'drill + "Bagi habis lah."'},
	{id: 'switch', srcStart: 97.14, srcEnd: 98.74, zoomFrom: 1.0, zoomTo: 1.05, zoomOriginY: O, note: '"Bila dah switch, pastikan switch."'},
	{id: 'pasang', srcStart: 99.4, srcEnd: 102.86, zoomFrom: 1.04, zoomTo: 1.09, zoomOriginY: O, note: '"Kau akan pasang bola pada dia. Kau jump. Okay, bola tu ke sana dulu."'},
	{id: 'saya', srcStart: 104.32, srcEnd: 105.3, zoomFrom: 1.0, zoomTo: 1.04, zoomOriginY: O, note: '"Bila kau dah switch?" "Okay, saya switch." (player answers)'},
	{id: 'switch3', srcStart: 109.3, srcEnd: 110.7, zoomFrom: 1.06, zoomTo: 1.1, zoomOriginY: O, note: '"Switch. Switch. Switch."'},
	{id: 'drill', srcStart: 112.96, srcEnd: 116.0, zoomFrom: 1.0, zoomTo: 1.06, zoomOriginY: O, note: 'the switch run, natural sound'},
	{id: 'lari', srcStart: 121.06, srcEnd: 121.68, zoomFrom: 1.0, zoomTo: 1.04, zoomOriginY: O, note: '"Ini kau lari sini."'},
	{id: 'highway', srcStart: 122.56, srcEnd: 123.5, zoomFrom: 1.06, zoomTo: 1.12, zoomOriginY: O, note: 'CLIMAX "Kau buka highway untuk dia. Tahan." (0.5 s pause cut)'},
	{id: 'silakan', srcStart: 124.66, srcEnd: 128.4, zoomFrom: 1.0, zoomTo: 1.08, zoomOriginY: O, note: '"Silakan." then the play runs into the end card'},
];

export const EDL = createEdl({
	defs: DEFS,
	transcript,
	outroFrames: 105,
	fix: {'45': '45°'},
	// Whisper starts the first word of a phrase up to 0.5 s early (room tone before the
	// voice). Every cut is trimmed to the measured voice onset; these re-time those words.
	merge: [
		{s: 22.24, e: 22.3, text: 'Yang', start: 22.6, end: 22.68},
		{s: 43.74, e: 43.8, text: 'Memang', start: 44.16, end: 44.24},
		{s: 55.86, e: 55.9, text: 'Kau', start: 56.32, end: 56.38},
		{s: 65.28, e: 65.3, text: 'Flow', start: 65.7, end: 65.76},
		{s: 81.58, e: 81.6, text: 'Lagi', start: 81.98, end: 82.06},
		{s: 96.76, e: 96.8, text: 'Bila', start: 97.16, end: 97.32},
		{s: 104.08, e: 104.1, text: 'Bila', start: 104.34, end: 104.36},
		{s: 120.68, e: 120.7, text: 'Ini', start: 121.08, end: 121.12},
		{s: 122.2, e: 122.25, text: 'Kau', start: 122.58, end: 122.64},
		{s: 124.54, e: 124.6, text: 'Silakan', start: 124.7, end: 124.98},
	],
});
