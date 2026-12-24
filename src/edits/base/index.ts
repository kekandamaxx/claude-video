import {EDL} from './edl';
import {Graphics, SHAKE_HITS} from './Graphics';
import {T} from './moments';
import {camera, REEL} from './camera';
import faces from './faces.json';
import type {Cue, EditConfig} from '../../lib/edit';

// `at` is the output frame where the sound's transient lands (HIT table in AudioLayer).
const CUES: Cue[] = [
	// Hook: no base -> collapse, then the turn
	{sfx: 'glitch_break', at: T.noBase + 1, vol: 0.45},
	{sfx: 'bass_hit', at: T.noBase, vol: 0.55},
	{sfx: 'riser', at: T.hookEnd, vol: 0.4, fadeIn: 14},
	{sfx: 'impact_big', at: T.kilas + 1, vol: 0.7, trim: 1.7, dur: 50},
	{sfx: 'swoosh_wind', at: T.kilas + 8, vol: 0.6},
	{sfx: 'whoosh_cine', at: T.spin + 4, vol: 0.65},
	// Why
	{sfx: 'whoosh_fast', at: T.base1, vol: 0.45, dur: 40},
	{sfx: 'pop_light', at: T.base1 + 6, vol: 0.45},
	{sfx: 'drum_deep', at: T.base, vol: 0.75, dur: 45},
	{sfx: 'wood_hit', at: T.base, vol: 0.5},
	{sfx: 'swoosh_accent', at: T.base2 + 4, vol: 0.5},
	{sfx: 'bass_drum', at: T.rendah, vol: 0.8},
	// Pass and read
	{sfx: 'whoosh_fast', at: T.pass, vol: 0.5, dur: 40},
	{sfx: 'swoosh_accent', at: T.tangkap + 5, vol: 0.5},
	{sfx: 'pop_hard', at: T.passing, vol: 0.4},
	{sfx: 'zoom_impact', at: T.pilih, vol: 0.4, dur: 30},
	{sfx: 'pop_light', at: T.pilih + 6, vol: 0.4},
	{sfx: 'shield', at: T.sana, vol: 0.55},
	{sfx: 'shield', at: T.sini, vol: 0.6},
	{sfx: 'pop_hard', at: T.okey, vol: 0.4},
	// Footwork: one stomp per "ta"
	{sfx: 'whoosh_fast', at: T.tata, vol: 0.45, dur: 40},
	{sfx: 'bass_drum', at: T.ta1, vol: 0.75},
	{sfx: 'wood_hit', at: T.ta1, vol: 0.55},
	{sfx: 'bass_drum', at: T.ta2, vol: 0.85},
	{sfx: 'wood_hit', at: T.ta2, vol: 0.6},
	{sfx: 'swoosh_wind', at: T.masuk1 + 5, vol: 0.55},
	{sfx: 'bass_drum', at: T.ta3, vol: 0.75},
	{sfx: 'wood_hit', at: T.ta3, vol: 0.55},
	{sfx: 'bass_drum', at: T.ta4, vol: 0.85},
	{sfx: 'wood_hit', at: T.ta4, vol: 0.6},
	{sfx: 'swoosh_wind', at: T.masuk2 + 5, vol: 0.55},
	// All together: the music drops out in slow motion, a heartbeat carries it
	{sfx: 'whoosh_fast', at: T.fake, vol: 0.5, dur: 40},
	{sfx: 'whoosh_deep', at: T.slow, vol: 0.75, dur: 60},
	{sfx: 'heartbeat', at: T.dBase, vol: 0.9, dur: 50},
	{sfx: 'drum_deep', at: T.dBase, vol: 0.45, dur: 40},
	{sfx: 'whoosh_cine', at: T.dTurn + 6, vol: 0.55},
	{sfx: 'riser', at: T.release, vol: 0.5, fadeIn: 20},
	{sfx: 'impact_fast', at: T.release, vol: 0.7},
	{sfx: 'swoosh_accent', at: T.release + 7, vol: 0.6},
	// Goal
	{sfx: 'impact_trailer', at: T.net, vol: 0.85, dur: 90},
	{sfx: 'bass_hit', at: T.net, vol: 0.7},
	{sfx: 'cheer', at: T.net + 14, vol: 0.32, dur: 74},
	// End card
	{sfx: 'bass_drum', at: T.tamat + 3, vol: 0.8},
	{sfx: 'bass_drum', at: T.tamat + 16, vol: 0.9},
	{sfx: 'whoosh_cine', at: T.tamat + 17, vol: 0.4},
];

export const baseEdit: EditConfig = {
	id: 'base',
	edl: EDL,
	faces,
	media: {
		master: 'base/video/master.mp4',
		proxy: 'base/video/proxy.mp4',
		voice: 'base/audio/voice.wav',
		music: 'base/audio/bed.wav', // already on the output timeline (scripts/base/bed.py)
		musicTrimFrames: 0,
	},
	captionY: 1352,
	zoomOriginY: 850,
	captionKeys: new Set(['BASE', 'TURN', 'HANDBALL', 'PASSING', 'SANA', 'SINI', 'TA-TA', 'MASUK', 'OKEY']),
	captionAutoFit: true,
	captionsOff: ['hook'],
	shade: 0.4,
	camera,
	cameraSource: REEL,
	Graphics,
	shakeHits: SHAKE_HITS,
	cues: CUES,
	musicUnderSpeech: 0.062,
	musicInGaps: 0.3,
	sfxBus: 0.6,
	sfxUnderSpeech: 0.095,
};
