// Edit decision list for the handball edit (chat uploads, 30 Nov 2026):
//   IMG_6011  huddle, "satu gol je, lima minit lagi" + the piston play     (49.4 s)
//   IMG_6013  sideline, coach watching the game from behind              (45.1 s)
//   IMG_6017  huddle, the penalty talk                                    (36.5 s)
//   IMG_6015  sideline, the goal (coach asked for 3-12 s)                 (71.9 s)
// scripts/prepare_trio.sh joins them back to back on one source clock (OFF below),
// so every range here is `clip-local time + OFF[clip]`.
//
// Story: cold open on the strongest line (penalty: "kita bukan nak shooting"),
// rewind to the 5-minutes-left timeout (piston), the penalty talk, then the payoff:
// "Cari satu!" from the sideline runs straight into the goal (6015, 3-12 s) and the
// coach's celebration under the end card.
//
// Dropped: 6011 "Guys, ni orang akan buat apa? No, no" (lead-in), "Kalau tak inan dia"
// (unclear), "Bola ni" (unclear), "Piston ni lah untuk menarik gol tu keluar" (repeats "itu tarik dia"),
// the 3rd/4th "tebuk, release", "Dia pasti dengan kecik" x2 + "Laya tak masuk" +
// "Lepas-lepas..." (unclear); 6013 everything but "Cari satu" (game noise,
// "Kotak payung" unclear, "Terima kasih kerana menonton" is a Whisper hallucination);
// 6017 "Kau settle keeper / mindset keeper" (lead-in, partly off-mic), "Ok ingat",
// "ke bola tu, lantar" + the 1.3 s pause before "semua", "Reply/Look like", the second
// "Jangan ..." at 33.2 s (passes disagree: "terlepas" / "pressure" / "periksa").
// v2 (goal clip added, kept at 45 s): also dropped "Sebab tu bila", "Dia buatkan keluar
// dan betul-betul masuk" (the tak-keluar rule says the same), "Kalau kau perasan masa
// lawan", the pause after "kan", and the hands-in shout (the end card now sits on the goal).
//
// Layout (YuNet, 5 fps, faces.json): 6017 faces at y 430-850 -> graphics in the strip
// y 262-410 above the coach's cap, captions at y 1160-1400 on the players' backs.
// 6011 faces at y 605-1000 -> graphics y 262-560, captions y 1160-1400.
// 6013 / 6015 coach seen from behind, players tiny at y 780-900 -> graphics in the ceiling y 262-700.
import transcript from './transcript.json';
import {createEdl, SegmentDef} from '../../lib/edl';

export const OFF = {c6011: 0, c6013: 49.4, c6017: 94.533333, c6015: 131.066667};
const a = (t: number) => +(t + OFF.c6011).toFixed(3);
const b = (t: number) => +(t + OFF.c6013).toFixed(3);
const c = (t: number) => +(t + OFF.c6017).toFixed(3);
const d = (t: number) => +(t + OFF.c6015).toFixed(3);

const CAP = 1285; // caption centre on the players' backs (all three clips)
const O11 = 650; // zoom pivots on each clip's face band, so faces barely move
const O13 = 860;
const O17 = 480;
const O15 = 980; // 6015: the coach's head when he turns to celebrate

const DEFS: SegmentDef[] = [
	{id: 'hook', srcStart: c(5.55), srcEnd: c(8.95), zoomFrom: 1.1, zoomTo: 1.16, captionY: CAP, zoomOriginY: O17, note: 'HOOK (6017): "Penalti ni kita bukan nak shooting. Keeper dia bagus. Kau kena faham tak?"'},
	{id: 'gol', srcStart: a(2.95), srcEnd: a(4.65), zoomFrom: 1.0, zoomTo: 1.04, captionY: CAP, zoomOriginY: O11, note: 'Rewind (6011): "Satu gol je, lima minit lagi."'},
	{id: 'piston', srcStart: a(5.95), srcEnd: a(7.85), zoomFrom: 1.04, zoomTo: 1.07, captionY: CAP, zoomOriginY: O11, note: '"Piston mana piston?" (starts on "piston"; "Bola ni" before it is unclear)'},
	{id: 'inout', srcStart: a(8.3), srcEnd: a(12.05), zoomFrom: 1.0, zoomTo: 1.05, captionY: CAP, zoomOriginY: O11, note: '"In, out, in, out, in, out. Itu tarik dia."'},
	{id: 'tebuk', srcStart: a(23.88), srcEnd: a(26.36), zoomFrom: 1.06, zoomTo: 1.1, captionY: CAP, zoomOriginY: O11, note: '"Piston tu, tebuk, release, tebuk, release" (2 of 4 kept; starts on "piston")'},
	{id: 'takKeluar', srcStart: a(32.1), srcEnd: a(36.3), zoomFrom: 1.0, zoomTo: 1.06, captionY: CAP, zoomOriginY: O11, note: '"Tak keluar ni, tebuk. Tak keluar. Masuk. Itu cara dia."'},
	{id: 'budak', srcStart: c(9.05), srcEnd: c(10.98), zoomFrom: 1.0, zoomTo: 1.03, captionY: CAP, zoomOriginY: O17, note: '"Macam budak lelaki semalam main, kan."'},
	{id: 'attack', srcStart: c(11.3), srcEnd: c(14.1), zoomFrom: 1.05, zoomTo: 1.08, captionY: CAP, zoomOriginY: O17, note: '"Attack, attack, attack. Shooting, shooting, shooting. Semua tak goal." (0.3 s pause cut)'},
	{id: 'bawah', srcStart: c(19.8), srcEnd: c(23.62), zoomFrom: 1.0, zoomTo: 1.05, captionY: CAP, zoomOriginY: O17, note: '"Letak bawah. Takde shooting pun. Bola slow je, tapi bola tu pergi."'},
	{id: 'laju', srcStart: c(23.62), srcEnd: c(26.24), zoomFrom: 1.08, zoomTo: 1.12, captionY: CAP, zoomOriginY: O17, note: '"Kalau kau shooting, shooting, shooting, keeper laju nak move."'},
	{id: 'gerak', srcStart: c(27.18), srcEnd: c(29.82), zoomFrom: 1.0, zoomTo: 1.05, captionY: CAP, zoomOriginY: O17, note: '"Tapi bila penalti ni, kau bagi dia bergerak dulu."'},
	{id: 'jangan', srcStart: c(29.82), srcEnd: c(32.28), zoomFrom: 1.12, zoomTo: 1.2, captionY: CAP, zoomOriginY: O17, note: 'CLIMAX: "Jangan terlepas." Runs straight on from "bergerak dulu"; the cut is a punch-in only (dialogue is continuous)'},
	{id: 'cari', srcStart: b(0.8), srcEnd: b(2.3), zoomFrom: 1.0, zoomTo: 1.06, captionY: CAP, zoomOriginY: O13, note: 'Sideline (6013), live game: "Cari satu, cari satu!"'},
	{id: 'goal', srcStart: d(3.0), srcEnd: d(12.0), zoomFrom: 1.0, zoomTo: 1.1, captionY: CAP, zoomOriginY: O15, captions: false, note: 'PAYOFF (6015, 3-12 s as asked): the goal (crowd erupts at 8.75 s), the coach celebrates; end card on its last 3 s'},
];

export const EDL = createEdl({
	defs: DEFS,
	transcript,
	outroFrames: 23,
	maxWords: 4,
	// Coach's correction: "tebuk" (ASR wrote "tepuk").
	fix: {lima: '5', buahkan: 'BUATKAN', goal: 'GOL', 'tepuk,': 'TEBUK', 'tepuk.': 'TEBUK', tepuk: 'TEBUK'},
});
