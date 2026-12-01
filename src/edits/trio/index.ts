import {EDL} from './edl';
import {Graphics, SHAKE_HITS, T} from './Graphics';
import {HF} from './hf';
import faces from './faces.json';
import type {Cue, EditConfig} from '../../lib/edit';

// SFX cues: `at` is the output frame where the file's transient lands (HIT table in
// AudioLayer). Everything on top of a word is side-chained down by the SFX bus.
const CUES: Cue[] = [
	// HOOK: penalti, bukan shooting (strike), keeper dia bagus
	{sfx: 'bass_hit', at: T.penalti - 1, vol: 0.45},
	{sfx: 'whoosh_fast', at: T.bukan - 2, vol: 0.35},
	{sfx: 'impact_fast', at: T.shooting + 4, vol: 0.45},
	{sfx: 'pop_light', at: T.keeper - 1, vol: 0.35},
	{sfx: 'pop_light', at: T.keeper + 13, vol: 0.3},
	// clock stinger: glitch in, scoreboard tick, heartbeat under the stakes
	{sfx: 'glitch_break', at: T.gol, vol: 0.3},
	{sfx: 'whoosh_cine', at: T.gol + 3, vol: 0.3},
	{sfx: 'tick', at: T.tick, vol: 0.35},
	{sfx: 'heartbeat', at: T.gol + 6, vol: 0.35, dur: 50},
	// piston board: drop, marker pulse, every in/out, the pull
	{sfx: 'swoosh_accent', at: T.piston + 4, vol: 0.35},
	{sfx: 'pop_light', at: T.pistonWord, vol: 0.3},
	...T.beats.map((f, i) => ({sfx: i % 2 ? 'tick' : 'pop_light', at: f, vol: 0.28})),
	{sfx: 'whoosh_hit', at: T.tarik, vol: 0.2, dur: 104},
	// tebuk / release
	...T.tebukWords.map((f, i) => ({sfx: i % 2 ? 'swoosh_accent' : 'pop_hard', at: f - 1, vol: 0.35})),
	// keluar -> masuk
	{sfx: 'whoosh_fast', at: T.keluarWord - 2, vol: 0.35},
	{sfx: 'impact_fast', at: T.masukWord, vol: 0.4},
	// tak keluar? tebuk / masuk, itu cara dia
	{sfx: 'pop_light', at: T.tk1 - 1, vol: 0.3},
	{sfx: 'pop_hard', at: T.tebuk1 - 1, vol: 0.35},
	{sfx: 'pop_light', at: T.tk2 - 1, vol: 0.3},
	{sfx: 'bass_drum', at: T.masuk2, vol: 0.4},
	{sfx: 'zoom_impact', at: T.cara - 1, vol: 0.35},
	// sideline: crowd swell, cari satu
	{sfx: 'whoosh_cine', at: T.cari, vol: 0.35},
	{sfx: 'crowd', at: T.cari - 4, vol: 0.3, dur: 56, fadeIn: 6},
	{sfx: 'impact_fast', at: T.cari1, vol: 0.35},
	// attack x3, shooting x3, semua tak gol
	{sfx: 'pop_light', at: T.budakWord - 2, vol: 0.3},
	...T.attacks.map((f) => ({sfx: 'tick', at: f, vol: 0.32})),
	...T.shootings.map((f) => ({sfx: 'pop_hard', at: f, vol: 0.3})),
	{sfx: 'buzzer', at: T.takGol + 6, vol: 0.32},
	// letak bawah, bola slow, tapi pergi
	{sfx: 'pop_light', at: T.perasanWord - 3, vol: 0.3},
	{sfx: 'swoosh_wind', at: T.letak, vol: 0.35},
	{sfx: 'pop_light', at: T.slow - 1, vol: 0.3},
	{sfx: 'bass_drum', at: T.pergi, vol: 0.35},
	// shooting x3 -> keeper laju nak move
	...T.lajuShoot.map((f) => ({sfx: 'tick', at: f, vol: 0.3})),
	{sfx: 'whoosh_fast', at: T.keeperLaju, vol: 0.4},
	// penalti, bagi dia gerak dulu: riser lands on the climax
	{sfx: 'pop_hard', at: T.penalti2 - 1, vol: 0.35},
	{sfx: 'riser', at: T.terlepas, vol: 0.3},
	// CLIMAX
	{sfx: 'bass_hit', at: T.jangan + 1, vol: 0.4},
	{sfx: 'impact_trailer', at: T.terlepas, vol: 0.5, dur: 60},
	// chant + end card
	{sfx: 'crowd', at: T.chant, vol: 0.3, dur: T.end - T.chant},
	{sfx: 'whoosh_cine', at: HF.endcard.from + 6, vol: 0.3},
	{sfx: 'bass_drum', at: HF.endcard.from + 12, vol: 0.35},
];

export const trioEdit: EditConfig = {
	id: 'trio',
	edl: EDL,
	faces,
	media: {
		master: 'trio/video/master.mp4',
		proxy: 'trio/video/proxy.mp4',
		voice: 'trio/audio/voice.wav',
		music: 'shared/music/epical_drums_02.wav',
		musicTrimFrames: 0,
	},
	captionY: 1285,
	zoomOriginY: 650,
	captionKeys: new Set(['PENALTI', 'BUKAN', 'SHOOTING', 'KEEPER', 'BAGUS', 'GOL', '5', 'MINIT', 'PISTON', 'IN', 'OUT', 'TARIK', 'TEBUK', 'RELEASE', 'KELUAR', 'MASUK', 'BETUL-BETUL', 'CARA', 'CARI', 'SATU', 'ATTACK', 'LETAK', 'BAWAH', 'SLOW', 'PERGI', 'LAJU', 'MOVE', 'BERGERAK', 'DULU', 'JANGAN', 'TERLEPAS']),
	captionAutoFit: true,
	maxFaceHeight: 320,
	Graphics,
	shakeHits: SHAKE_HITS,
	// "Sebab tu" opens the tebuk line under his breath: +3.5 dB clip gain on its first 0.6 s.
	voiceGain: (f) => (f >= EDL.seg('tebuk').outFrom && f < EDL.seg('tebuk').outFrom + 18 ? 1.5 : 1),
	cues: CUES,
	// Sports-hall dialogue with crowd noise: the bed sits 2 dB under the coach edits.
	musicUnderSpeech: 0.08,
	musicInGaps: 0.26,
	sfxBus: 0.55,
};
