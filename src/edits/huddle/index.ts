import {EDL, CAP_Y} from './edl';
import {Graphics, SHAKE_HITS, T} from './Graphics';
import faces from './faces.json';
import type {Cue, EditConfig} from '../../lib/edit';

// SFX cues: `at` is the output frame where the file's transient lands (HIT table
// in AudioLayer). Effects on top of words are side-chained down by the SFX bus.
const CUES: Cue[] = [
	// Hook: JANGAN FANCY stamp
	{sfx: 'pop_light', at: T.hook + 2, vol: 0.35},
	{sfx: 'swoosh_accent', at: T.hookJangan - 3, vol: 0.3},
	{sfx: 'impact_fast', at: T.hookFancy, vol: 0.45},
	{sfx: 'glitch_break', at: T.hookFancy + 6, vol: 0.18},
	// Berdentum-dentum, tak jadi
	{sfx: 'whoosh_fast', at: T.dentum - 3, vol: 0.4},
	{sfx: 'bass_hit', at: T.dentumWord, vol: 0.45},
	{sfx: 'bass_drum', at: T.dentumWord + 10, vol: 0.35},
	{sfx: 'buzzer', at: T.takJadi, vol: 0.16, dur: 18},
	// Placing: letak atas x2, bukan fancy
	{sfx: 'swoosh_wind', at: T.placing - 2, vol: 0.35},
	{sfx: 'pop_hard', at: T.letak1, vol: 0.4},
	{sfx: 'pop_hard', at: T.letak2, vol: 0.4},
	{sfx: 'swoosh_accent', at: T.bukan - 2, vol: 0.25},
	{sfx: 'glitch_break', at: T.fancyWord + 4, vol: 0.18},
	// Letak je, penalti, EASY
	{sfx: 'whoosh_cine', at: T.penalti - 4, vol: 0.35},
	{sfx: 'tick', at: T.pen1 - 1, vol: 0.35},
	{sfx: 'impact_fast', at: T.easy, vol: 0.4},
	// Fly
	{sfx: 'whoosh_fast', at: T.fly - 3, vol: 0.35},
	{sfx: 'swoosh_wind', at: T.flyWord, vol: 0.4},
	{sfx: 'pop_light', at: T.mainNi - 1, vol: 0.35},
	// Tak ada orang -> Ipan direct
	{sfx: 'whoosh_cine', at: T.orang - 4, vol: 0.3},
	{sfx: 'pop_light', at: T.takAda + 6, vol: 0.35},
	{sfx: 'pop_hard', at: T.ipan, vol: 0.35},
	{sfx: 'swoosh_accent', at: T.direct - 2, vol: 0.3},
	// Tactic board (HyperFrames): tarik sini -> hantar terus -> cross, CANTIK
	{sfx: 'whoosh_cine', at: T.board - 3, vol: 0.35},
	{sfx: 'pop_light', at: T.board + 6, vol: 0.3},
	{sfx: 'pop_light', at: T.board + 10, vol: 0.3},
	{sfx: 'swoosh_accent', at: T.tarikWord, vol: 0.3},
	{sfx: 'whoosh_fast', at: T.hantar + 4, vol: 0.35},
	{sfx: 'swoosh_wind', at: T.crossWord - 4, vol: 0.3},
	{sfx: 'impact_fast', at: T.cantik + 2, vol: 0.4},
	// Nabil
	{sfx: 'swoosh_wind', at: T.nabi - 2, vol: 0.35},
	{sfx: 'pop_hard', at: T.guna - 1, vol: 0.35},
	// Kempa
	{sfx: 'whoosh_fast', at: T.kempa - 3, vol: 0.35},
	{sfx: 'pop_light', at: T.kempaWord - 1, vol: 0.4},
	{sfx: 'pop_light', at: T.kempaBoleh, vol: 0.35},
	// Timing
	{sfx: 'whoosh_cine', at: T.timing - 4, vol: 0.3},
	{sfx: 'tick', at: T.cuma + 2, vol: 0.3},
	{sfx: 'tick', at: T.cuma + 16, vol: 0.3},
	{sfx: 'pop_hard', at: T.timingWord - 1, vol: 0.38},
	// Ready, nak terbang
	{sfx: 'swoosh_accent', at: T.terbang - 2, vol: 0.3},
	{sfx: 'pop_light', at: T.ready - 1, vol: 0.38},
	{sfx: 'swoosh_wind', at: T.terbangWord, vol: 0.4},
	// Bola tak pergi -> boleh je
	{sfx: 'whoosh_fast', at: T.tapi - 3, vol: 0.3},
	{sfx: 'glitch_break', at: T.pergi, vol: 0.22},
	{sfx: 'pop_hard', at: T.bolehJe - 1, vol: 0.4},
	// Callback: JANGAN FANCY SANGAT
	{sfx: 'riser', at: T.fancyFancy, vol: 0.14},
	{sfx: 'impact_fast', at: T.fancyFancy, vol: 0.45},
	{sfx: 'glitch_break', at: T.fancyFancy + 6, vol: 0.18},
	// Bola keeper, bola laju
	{sfx: 'whoosh_fast', at: T.keeper - 3, vol: 0.35},
	{sfx: 'zoom_impact', at: T.laju, vol: 0.4},
	// Outro + HyperFrames end card (JANGAN 11 f, FANCY 18 f, strike 26 f, LETAK JE 42 f)
	{sfx: 'whoosh_cine', at: T.outro - 3, vol: 0.35},
	{sfx: 'crowd', at: T.outro - 4, vol: 0.16, trim: 4.5, fadeIn: 8},
	{sfx: 'bass_hit', at: T.outro + 11, vol: 0.4},
	{sfx: 'bass_hit', at: T.outro + 18, vol: 0.4},
	{sfx: 'swoosh_accent', at: T.outro + 26, vol: 0.3},
	{sfx: 'impact_trailer', at: T.outro + 42, vol: 0.45, dur: 60},
];

export const huddleEdit: EditConfig = {
	id: 'huddle',
	edl: EDL,
	faces,
	media: {
		master: 'huddle/video/master.mp4',
		proxy: 'huddle/video/proxy.mp4',
		voice: 'huddle/audio/voice.wav',
		music: 'shared/music/epical_drums_02.wav',
		musicTrimFrames: 61, // first drum hit at 2.04 s lands on the hook
	},
	captionY: CAP_Y,
	zoomOriginY: 900,
	captionKeys: new Set(['FANCY', 'BERDENTUM-DENTUM', 'PLACING', 'LETAK', 'ATAS', 'PENALTI', 'EASY', 'FLY', 'DIRECT', 'TARIK', 'TERUS', 'CROSS', 'CANTIK', 'NABIL', 'KEMPA', 'TIMING', 'READY', 'TERBANG', 'LAJU', 'KEEPER']),
	captionAutoFit: true,
	Graphics,
	shakeHits: SHAKE_HITS,
	cues: CUES,
	// The Nabil take (29.7-32.8 s) was spoken quieter: +3 dB clip gain.
	voiceGain: (f) => (f >= EDL.seg('nabi').outFrom && f < EDL.segEnd('nabi') ? 1.41 : 1),
	musicUnderSpeech: 0.075, // gym crowd noise already sits under the voice: 2.5 dB under the default
	musicInGaps: 0.28,
	sfxBus: 0.55,
};
