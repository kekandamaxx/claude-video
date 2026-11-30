// Edit decision list for IMG_7736.MOV (71.3 s raw, 4K portrait): UMPSA Handball
// post-game huddle, the coach's feedback on placing shots and passing.
//
// Speech ends at 56.1 s; 57-71 s is the team breaking up (no usable dialogue), so
// it only supplies the outro picture. Dropped: "Dia" (0.00, unclear), "Okay" (7.18),
// "Tak ada syukur. Lepas-lepas" (10.9-12.3, unclear), "Okay?" (16.2), "Dipin ni bola
// tu" (20.7-21.6, unclear), the first take "Dia main tarik sini" (24.1-24.9, repeats
// "banyak tarik sini"), "Idea main cross itu boleh" (26.1-27.2, first take of the
// crossing line), "Ada contoh Nabil" (28.8-29.6), "Tak guna" (34.0-34.6, 0.00 conf.),
// "Boleh, boleh, boleh" (46.0-47.4), "Bola keeper ni" x2 (53.7-56.1, repeats) and
// every pause over 0.25 s.
//
// Faces sit in y 844-1440 (YuNet, conf >= 0.7) for every kept line, so graphics use
// the top band (260-610) and captions the band right above the faces (centre 720).
import transcript from './transcript.json';
import {createEdl, SegmentDef} from '../../lib/edl';

export const CAP_Y = 720;
const Z = 900; // zoom pivot on the top of the face band: faces move down, never up into the captions

const DEFS: SegmentDef[] = [
	{id: 'hook', srcStart: 49.2, srcEnd: 50.95, zoomFrom: 1.1, zoomTo: 1.14, captionY: CAP_Y, zoomOriginY: Z, note: 'HOOK (cold open) "Cuma jangan fancy sangat."'},
	{id: 'dentum', srcStart: 0.1, srcEnd: 1.86, zoomFrom: 1.0, zoomTo: 1.04, captionY: CAP_Y, zoomOriginY: Z, note: '"Korang datang berdentum-dentum, tak jadi."'},
	{id: 'placing', srcStart: 1.86, srcEnd: 6.45, zoomFrom: 1.06, zoomTo: 1.1, captionY: CAP_Y, zoomOriginY: Z, note: '"Jadi korang ni placing lah. Letak atas, letak atas. Dia bukannya fancy." (continuous with dentum: punch-in on "Jadi")'},
	{id: 'penalti', srcStart: 7.5, srcEnd: 10.6, zoomFrom: 1.0, zoomTo: 1.05, captionY: CAP_Y, zoomOriginY: Z, note: '"Kau letak je. Paham? Macam kau tengok penalti. Easy ye penalti."'},
	{id: 'fly', srcStart: 12.42, srcEnd: 15.62, zoomFrom: 1.04, zoomTo: 1.09, captionY: CAP_Y, zoomOriginY: Z, note: '"So, main ni. Kalau kau dah fly, tu main ni lah."'},
	{id: 'orang', srcStart: 16.95, srcEnd: 18.27, zoomFrom: 1.0, zoomTo: 1.03, captionY: CAP_Y, zoomOriginY: Z, note: '"Mereka tak ada pun."'},
	{id: 'ipan', srcStart: 19.01, srcEnd: 20.35, zoomFrom: 1.06, zoomTo: 1.09, captionY: CAP_Y, zoomOriginY: Z, note: '"Ipan tadi. Boleh hantar direct pergi?" (0.75 s pause cut)'},
	{id: 'tarik', srcStart: 22.29, srcEnd: 24.0, zoomFrom: 1.0, zoomTo: 1.04, captionY: CAP_Y, zoomOriginY: Z, note: '"Boleh. Sebabnya banyak tarik sini."'},
	{id: 'terus', srcStart: 24.9, srcEnd: 25.52, zoomFrom: 1.05, zoomTo: 1.07, captionY: CAP_Y, zoomOriginY: Z, note: '"...kau boleh hantar terus."'},
	{id: 'cross', srcStart: 27.17, srcEnd: 28.69, zoomFrom: 1.08, zoomTo: 1.11, captionY: CAP_Y, zoomOriginY: Z, note: '"Idea main cross tu cantik ni." (second, clearer take)'},
	{id: 'nabi', srcStart: 29.74, srcEnd: 32.81, zoomFrom: 1.0, zoomTo: 1.05, captionY: CAP_Y, zoomOriginY: Z, note: '"Nabil tu memang takde side lah. So kita guna Nabil untuk benda tu je."'},
	{id: 'kempa', srcStart: 34.61, srcEnd: 35.86, zoomFrom: 1.07, zoomTo: 1.1, captionY: CAP_Y, zoomOriginY: Z, note: '"Buat kempa pun boleh."'},
	{id: 'timing', srcStart: 36.47, srcEnd: 39.9, zoomFrom: 1.0, zoomTo: 1.05, captionY: CAP_Y, zoomOriginY: Z, note: '"Tadi tu boleh buat tu. Cuma Nabil hantar dia, timing pass."'},
	{id: 'terbang', srcStart: 40.99, srcEnd: 43.38, zoomFrom: 1.04, zoomTo: 1.08, captionY: CAP_Y, zoomOriginY: Z, note: '"BP tu pun ready dah. Aku tengok dia nak terbang tadi."'},
	{id: 'tapi', srcStart: 43.44, srcEnd: 44.27, zoomFrom: 1.08, zoomTo: 1.1, captionY: CAP_Y, zoomOriginY: Z, note: '"Tapi bola..."'},
	{id: 'takpergi', srcStart: 44.64, srcEnd: 46.24, zoomFrom: 1.1, zoomTo: 1.12, captionY: CAP_Y, zoomOriginY: Z, note: '"...tu tak pergi. Boleh je." (0.37 s pause cut)'},
	{id: 'fancy', srcStart: 49.2, srcEnd: 50.95, zoomFrom: 1.0, zoomTo: 1.06, captionY: CAP_Y, zoomOriginY: Z, note: '"Cuma jangan fancy sangat." (in context; the hook pays off here)'},
	{id: 'keeper', srcStart: 51.44, srcEnd: 53.42, zoomFrom: 1.06, zoomTo: 1.1, captionY: CAP_Y, zoomOriginY: Z, note: '"Bola keeper tu, sebab bola laju."'},
	{id: 'team', srcStart: 62.8, srcEnd: 67.3, zoomFrom: 1.0, zoomTo: 1.06, zoomOriginY: Z, voice: false, note: 'Outro picture: the huddle breaking up, under the end card (no dialogue)'},
];

export const EDL = createEdl({
	defs: DEFS,
	transcript,
	outroFrames: 24,
	maxChunkWords: 4,
	fix: {
		// Player names, confirmed by the coach: Ipan (ASR "Dipan"), Nabil (ASR "Nabi"), BP (ASR "Bipi").
		'Dipan': 'Ipan',
		'Nabi': 'Nabil',
		'Bipi': 'BP',
		'itu': 'tu',
		'So,': 'So', // keep "So main ni" as one caption
		'pasang.': 'pass.', // ASR "pasang" (0.5 conf.): "timing pass" (to confirm)
	},
	merge: [
		{s: 0.6, e: 1.3, text: 'BERDENTUM-DENTUM', start: 0.68, end: 1.34},
		{s: 13.6, e: 14.3, text: 'KALAU', start: 13.62, end: 14.38}, // "Habis kau kalau" -> "kalau" (kept on the full span so the music ducks under it)
		{s: 43.9, e: 44.0, text: 'BOLA', start: 43.94, end: 44.2}, // ASR stretched "bola" over the pause
	],
});
