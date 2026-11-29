import {EDL} from './edl';
import {Graphics, SHAKE_HITS, T} from './Graphics';
import faces from './faces.json';
import type {Cue, EditConfig} from '../../lib/edit';

// SFX cues: `at` is the output frame where the file's transient lands (HIT table in
// AudioLayer). Effects that sit on top of words are side-chained down by the SFX bus.
const CUES: Cue[] = [
	// Hook: JANGAN BELAKANG stamp -> TARIK KELUAR
	{sfx: 'impact_fast', at: T.jangan + 1, vol: 0.4, dur: 40},
	{sfx: 'swoosh_accent', at: T.berdiri - 3, vol: 0.2},
	{sfx: 'whoosh_hit', at: T.tarik - 1, vol: 0.35},
	{sfx: 'bass_hit', at: T.tarik + 1, vol: 0.4},
	// Intro + HyperFrames board (each board move gets a light tick/pop)
	{sfx: 'whoosh_cine', at: T.intro - 2, vol: 0.35},
	{sfx: 'pop_light', at: T.tengok - 3, vol: 0.4},
	{sfx: 'swoosh_wind', at: T.board, vol: 0.35},
	{sfx: 'pop_light', at: EDL.at('intro', 25.96), vol: 0.35},
	{sfx: 'pop_light', at: EDL.at('intro', 25.96) + 3, vol: 0.35},
	{sfx: 'tick', at: EDL.at('flow', 34.04), vol: 0.3},
	{sfx: 'tick', at: EDL.at('flow', 34.04) + 12, vol: 0.3},
	{sfx: 'pop_hard', at: EDL.at('sebelah', 40.26), vol: 0.3},
	{sfx: 'swoosh_accent', at: EDL.at('empat5', 42.64) - 2, vol: 0.3},
	{sfx: 'glitch_break', at: EDL.at('luar', 44.56) + 3, vol: 0.18},
	{sfx: 'whoosh_fast', at: EDL.at('luar', 47.0) - 6, vol: 0.35},
	{sfx: 'pop_hard', at: EDL.at('luar', 47.0) + 1, vol: 0.35},
	// Drill: flow -> lagi x3 -> bagi habis
	{sfx: 'whoosh_cine', at: T.flowgo - 8, vol: 0.35},
	{sfx: 'riser', at: T.run + 34, vol: 0.18},
	{sfx: 'zoom_impact', at: T.run, vol: 0.35},
	{sfx: 'pop_light', at: T.lagi1 - 1, vol: 0.25},
	{sfx: 'pop_light', at: T.lagi2 - 1, vol: 0.4},
	{sfx: 'pop_hard', at: T.lagi3 - 1, vol: 0.4},
	{sfx: 'swoosh_wind', at: T.habis - 2, vol: 0.25},
	{sfx: 'impact_fast', at: T.bagiHabis - 1, vol: 0.4},
	// Switch / pasang / jump
	{sfx: 'whoosh_fast', at: T.sw - 3, vol: 0.4},
	{sfx: 'swoosh_accent', at: T.pastikan - 2, vol: 0.3},
	{sfx: 'pop_light', at: T.bola - 2, vol: 0.35},
	{sfx: 'whoosh_hit', at: T.jump - 1, vol: 0.3},
	{sfx: 'pop_light', at: T.saya, vol: 0.35},
	{sfx: 'pop_light', at: T.sayaReply - 2, vol: 0.4},
	{sfx: 'swoosh_accent', at: T.sw3a - 2, vol: 0.3},
	{sfx: 'swoosh_accent', at: T.sw3b - 2, vol: 0.3},
	{sfx: 'swoosh_accent', at: T.sw3c - 2, vol: 0.3},
	{sfx: 'whoosh_cine', at: T.drill - 3, vol: 0.35},
	{sfx: 'heartbeat', at: T.drill + 30, vol: 0.25},
	// Climax: lari sini -> BUKA HIGHWAY -> TAHAN
	{sfx: 'riser', at: T.highway + 6, vol: 0.15},
	{sfx: 'swoosh_wind', at: T.lariWord - 3, vol: 0.2},
	{sfx: 'zoom_impact', at: T.hwWord, vol: 0.4},
	{sfx: 'impact_fast', at: T.tahan - 1, vol: 0.45},
	{sfx: 'pop_light', at: T.silakan + 4, vol: 0.4},
	// End card
	{sfx: 'impact_trailer', at: T.outro + 1, vol: 0.4, dur: 70},
	{sfx: 'crowd', at: T.outro - 6, vol: 0.16, trim: 4.5, fadeIn: 8},
];

export const latihanEdit: EditConfig = {
	id: 'latihan',
	edl: EDL,
	faces,
	media: {
		master: 'latihan/video/master.mp4',
		proxy: 'latihan/video/proxy.mp4',
		voice: 'latihan/audio/voice.wav',
		music: 'shared/music/epical_drums_02.wav',
		musicTrimFrames: 61, // first drum hit at 2.04 s lands on the hook
	},
	captionY: 1270,
	zoomOriginY: 900,
	captionKeys: new Set(['JANGAN', 'BELAKANG', 'BERDIRI', 'TARIK', 'KELUAR', 'TENGOK', 'DOUBLE', 'PIVOT', 'FLOW', 'SEBELAH', '45°', 'MASUK', 'DALAM', 'LUAR', 'LAGI', 'HABIS', 'SWITCH', 'PASTIKAN', 'PASANG', 'JUMP', 'LARI', 'HIGHWAY', 'TAHAN', 'SILAKAN']),
	captionAutoFit: true,
	maxFaceHeight: 520,
	Graphics,
	shakeHits: SHAKE_HITS,
	cues: CUES,
	musicUnderSpeech: 0.075,
	musicInGaps: 0.22,
	sfxBus: 0.55,
};
