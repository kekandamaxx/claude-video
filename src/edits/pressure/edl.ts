// Edit decision list for PressureEdit: the coach's pre-match talk before playing
// the army side ("askar"), shot as two iPhone takes (Google Drive: IMG_8247.MOV,
// IMG_8248.MOV). scripts/prepare_pressure.sh joins them into one 30 fps source:
// take A = 0-46.87 s (team talk), take B = 46.87-80.83 s (defence brief).
//
// Every cut sits on a pause found with Silero VAD + 50 ms loudness, and the whole
// cut voice track was re-transcribed to confirm no word is clipped.
// Dropped: "Ok ingat, simple je, jangan main pressure" (the closer says it again),
// "Diorang tak ada technical tau" (said twice; the second take is kept),
// "Temuk/Tembak, release" and "Dia pancat fitness" (unclear in every ASR pass),
// "Fitness memang korang kalah" (repeat of the hook), "Okay, jangan pressure"
// (repeat), "Dia panjat dia baru pergi" (repeat), "suci-suci stay" (unclear),
// every "Okay / Alright / Kan?" and the dead air between them.
//
// Faces (YuNet, faces.json) sit at y 864-1310 in take A and y 762-1213 in take B.
// Graphics stay in the top band (y 260-610). Captions go ABOVE the faces in take A
// (centre y 745) and BELOW them in take B (centre y 1320).
import transcript from './transcript.json';
import {createEdl, SegmentDef} from '../../lib/edl';

export const B_OFFSET = 1406 / 30;
const ABOVE = 745;
const BELOW = 1320;
const A_PIVOT = 1060;
const B_PIVOT = 990;

const DEFS: SegmentDef[] = [
	{id: 'hook', srcStart: 24.63, srcEnd: 28.31, zoomFrom: 1.12, zoomTo: 1.04, captionY: ABOVE, zoomOriginY: A_PIVOT, note: 'HOOK "Fitness, jangan lawan. Memang korang kalah. Diorang askar."'},
	{id: 'vs', srcStart: 28.31, srcEnd: 29.11, zoomFrom: 1.06, zoomTo: 1.1, captionY: ABOVE, zoomOriginY: A_PIVOT, voice: false, note: 'music hit: FITNESS vs TECHNICAL card (picture runs on, voice muted)'},
	{id: 'tech', srcStart: 19.93, srcEnd: 22.25, zoomFrom: 1.0, zoomTo: 1.05, captionY: ABOVE, zoomOriginY: A_PIVOT, note: '"Diorang main tak ada technical. Korang ada."'},
	{id: 'friendly', srcStart: 3.6, srcEnd: 7.14, zoomFrom: 1.04, zoomTo: 1.0, captionY: ABOVE, zoomOriginY: A_PIVOT, note: '"Hari tu korang ada friendly match dengan diorang. Korang kena satu point je."'},
	{id: 'santai', srcStart: 7.98, srcEnd: 11.62, zoomFrom: 1.0, zoomTo: 1.05, captionY: ABOVE, zoomOriginY: A_PIVOT, note: '"Tapi masa tu main santai, sebab kita dah main technical apa semua." (a stray "Okay" before it removed)'},
	{id: 'sama', srcStart: 11.85, srcEnd: 13.98, zoomFrom: 1.06, zoomTo: 1.08, captionY: ABOVE, zoomOriginY: A_PIVOT, note: '"So, buat benda yang sama je."'},
	{id: 'dont', srcStart: 14.42, srcEnd: 15.74, zoomFrom: 1.1, zoomTo: 1.12, captionY: ABOVE, zoomOriginY: A_PIVOT, note: '"Don\'t pressure yourself." (0.45 s pause cut, trailing "Ok?" dropped)'},
	{id: 'warn', srcStart: 35.86, srcEnd: 40.82, zoomFrom: 1.0, zoomTo: 1.06, captionY: ABOVE, zoomOriginY: A_PIVOT, note: '"Tapi, kau punya technical tu, dia nak drop macam ni, kau jangan amalkan sangat."'},
	{id: 'baca', srcStart: 41.15, srcEnd: 43.05, zoomFrom: 1.08, zoomTo: 1.1, captionY: ABOVE, zoomOriginY: A_PIVOT, note: '"Dua, tiga, empat kali dia boleh baca." (0.35 s pause cut)'},
	{id: 'cari', srcStart: 33.45, srcEnd: 34.28, zoomFrom: 1.0, zoomTo: 1.02, captionY: ABOVE, zoomOriginY: A_PIVOT, note: '"Cari dulu." (moved after the warning it answers)'},
	{id: 'defend', srcStart: 55.07, srcEnd: 58.47, zoomFrom: 1.0, zoomTo: 1.05, captionY: BELOW, zoomOriginY: B_PIVOT, note: 'take B "Kau tengok dia panjat, baru kau pergi. Tak panjat, jangan."'},
	{id: 'charge', srcStart: 61.64, srcEnd: 62.66, zoomFrom: 1.08, zoomTo: 1.1, captionY: BELOW, zoomOriginY: B_PIVOT, note: '"Panjat baru kau charge."'},
	{id: 'iman', srcStart: 66.92, srcEnd: 68.97, zoomFrom: 1.0, zoomTo: 1.04, captionY: BELOW, zoomOriginY: B_PIVOT, note: '"Yang ni Iman selalu nak keluar."'},
	{id: 'boleh', srcStart: 72.4, srcEnd: 73.65, zoomFrom: 1.04, zoomTo: 1.06, captionY: BELOW, zoomOriginY: B_PIVOT, note: '"Kau macam mana? Boleh main tak ni?"'},
	{id: 'tanam', srcStart: 47.31, srcEnd: 48.26, zoomFrom: 1.0, zoomTo: 1.04, captionY: BELOW, zoomOriginY: B_PIVOT, note: '"Aku nak kau tanam dia."'},
	{id: 'maruah', srcStart: 49.38, srcEnd: 50.65, zoomFrom: 1.06, zoomTo: 1.12, captionY: BELOW, zoomOriginY: B_PIVOT, note: 'CLIMAX "Maruah adik-beradik jaga." (1.1 s pause cut)'},
	{id: 'ingat', srcStart: 43.92, srcEnd: 44.49, zoomFrom: 1.0, zoomTo: 1.02, captionY: ABOVE, zoomOriginY: A_PIVOT, note: 'back to take A: "Kena ingat."'},
	{id: 'simple', srcStart: 44.88, srcEnd: 46.61, zoomFrom: 1.02, zoomTo: 1.06, captionY: ABOVE, zoomOriginY: A_PIVOT, note: '"Simple game je. Jangan pressure." -> end card'},
];

export const EDL = createEdl({defs: DEFS, transcript, outroFrames: 75});
