import {EDL} from './edl';
import {Graphics, SHAKE_HITS} from './Graphics';
import {T} from './moments';
import faces from './faces.json';
import type {Cue, EditConfig} from '../../lib/edit';

// `at` is the output frame where the sound's transient lands (HIT table in AudioLayer).
const CUES: Cue[] = [
	// Hook
	{sfx: 'impact_trailer', at: 1, vol: 0.3, dur: 70},
	{sfx: 'riser', at: T.susah - 2, vol: 0.5},
	{sfx: 'impact_big', at: T.susah, vol: 0.85, trim: 1.4, dur: 60},
	{sfx: 'bass_hit', at: T.susah, vol: 0.6},
	// Pace gauge
	{sfx: 'whoosh_fast', at: T.ikut, vol: 0.45},
	{sfx: 'swoosh_accent', at: T.laju1 - 1, vol: 0.5},
	{sfx: 'swoosh_accent', at: T.laju2 - 1, vol: 0.55},
	{sfx: 'glitch_break', at: T.laju3 + 2, vol: 0.4},
	// 5-1
	{sfx: 'tick', at: T.lima, vol: 0.6},
	{sfx: 'buzzer', at: T.satuSkor + 6, vol: 0.4, dur: 22},
	{sfx: 'drum_deep', at: T.satuSkor + 1, vol: 0.8, dur: 50},
	// Sabar
	{sfx: 'whoosh_deep', at: T.sabar - 2, vol: 0.6, dur: 70},
	{sfx: 'pop_light', at: T.dahCakap + 5, vol: 0.45},
	{sfx: 'pop_light', at: T.dahCakap + 14, vol: 0.45},
	// 3-4 biji / tamak
	{sfx: 'pop_hard', at: T.biji + 3, vol: 0.4},
	{sfx: 'pop_hard', at: T.biji + 6, vol: 0.4},
	{sfx: 'pop_hard', at: T.biji + 8, vol: 0.4},
	{sfx: 'sweep', at: T.tamak - 4, vol: 0.45},
	{sfx: 'whoosh_cine', at: T.tamak + 12, vol: 0.5},
	// Satu, satu, satu: ball landings
	{sfx: 'bass_drum', at: T.s1 + 1, vol: 0.6},
	{sfx: 'wood_hit', at: T.s1 + 1, vol: 0.5},
	{sfx: 'bass_drum', at: T.s2 + 1, vol: 0.7},
	{sfx: 'wood_hit', at: T.s2 + 1, vol: 0.55},
	{sfx: 'bass_drum', at: T.s3 + 1, vol: 0.65},
	{sfx: 'wood_hit', at: T.s3 + 1, vol: 0.5},
	// Gol / tahan
	{sfx: 'pop_hard', at: T.gol, vol: 0.45},
	{sfx: 'shield', at: T.tahan1, vol: 0.6},
	{sfx: 'glitch_break', at: T.sangkut, vol: 0.35},
	{sfx: 'swoosh_accent', at: T.pergi - 4, vol: 0.45},
	{sfx: 'shield', at: T.tahan2, vol: 0.6},
	{sfx: 'impact_fast', at: T.ambil + 8, vol: 0.55},
	// Come out / jangan tunggu
	{sfx: 'whoosh_fast', at: T.confSeg, vol: 0.4},
	{sfx: 'zoom_impact', at: T.comeOut, vol: 0.65},
	{sfx: 'impact_fast', at: T.jangan, vol: 0.45},
	// Training counter, then the sound drops away to a heartbeat
	{sfx: 'pop_hard', at: T.sess3 - 1, vol: 0.4},
	{sfx: 'tick', at: T.sess24 + 2, vol: 0.6},
	{sfx: 'tick', at: T.sess24 + 8, vol: 0.6},
	{sfx: 'drum_deep', at: T.kalah, vol: 0.55, dur: 60},
	{sfx: 'heartbeat', at: T.best - 4, vol: 0.9},
	{sfx: 'heartbeat', at: T.best + 30, vol: 0.9},
	// Road to the final
	{sfx: 'whoosh_cine', at: T.belum, vol: 0.5},
	{sfx: 'pop_hard', at: T.final0 - 1, vol: 0.4},
	{sfx: 'shield', at: T.belumLagi, vol: 0.4},
	{sfx: 'bass_hit', at: T.knockout, vol: 0.55},
	{sfx: 'swoosh_wind', at: T.jauh + 6, vol: 0.45},
	{sfx: 'impact_fast', at: T.besok, vol: 0.4},
	{sfx: 'riser', at: T.finalNi - 2, vol: 0.4, fadeIn: 20},
	{sfx: 'impact_trailer', at: T.finalNi, vol: 0.7, dur: 70},
	{sfx: 'swoosh_accent', at: T.jalan - 8, vol: 0.45},
	{sfx: 'whoosh_deep', at: T.final1, vol: 0.45, dur: 50},
	{sfx: 'zoom_impact', at: T.final2, vol: 0.6},
	// Reset: tape rewind under the falling score
	{sfx: 'rewind', at: T.r1 - 2, vol: 0.55, dur: 46},
	{sfx: 'bass_drum', at: T.r1, vol: 0.55},
	{sfx: 'bass_drum', at: T.r2, vol: 0.6},
	{sfx: 'bass_drum', at: T.r3, vol: 0.65},
	{sfx: 'impact_fast', at: T.r4 + 1, vol: 0.6},
	{sfx: 'pop_light', at: T.makan - 12, vol: 0.45},
	{sfx: 'pop_hard', at: T.makan - 1, vol: 0.4},
	// Huddle: silence, then the roar
	{sfx: 'whoosh_fast', at: T.huddle, vol: 0.5},
	{sfx: 'drum_deep', at: T.shout, vol: 0.8, dur: 40},
	{sfx: 'impact_big', at: T.roar, vol: 0.7, trim: 1.9, dur: 50},
	{sfx: 'impact_trailer', at: T.roar2, vol: 0.8, dur: 90},
	{sfx: 'cheer', at: T.roar2 + 12, vol: 0.3, dur: 80},
	// End card
	{sfx: 'bass_drum', at: T.outro - 8, vol: 0.7},
	{sfx: 'bass_drum', at: T.outro + 1, vol: 0.8},
	{sfx: 'bass_drum', at: T.outro + 10, vol: 0.9},
	{sfx: 'impact_trailer', at: T.outro + 23, vol: 0.45},
];

export const debriefEdit: EditConfig = {
	id: 'debrief',
	edl: EDL,
	faces,
	media: {
		master: 'debrief/video/master.mp4',
		proxy: 'debrief/video/proxy.mp4',
		voice: 'debrief/audio/voice.wav',
		music: 'debrief/audio/bed.wav', // two cues laid out on the output timeline (scripts/debrief/bed.py)
		musicTrimFrames: 0,
	},
	captionY: 1330,
	zoomOriginY: 850,
	captionKeys: new Set(['COMEBACK', 'SUSAH', 'LAJU', '5-1', 'SABAR', '3-4', 'TAMAK', 'SATU', 'TAHAN', 'GOL', 'CONFIDENT', 'OUT', 'TUNGGU', '24', 'KALAH', 'BEST', 'FINAL', 'KNOCKOUT', 'JAUH', 'PENAT', 'BESOK', 'TARGET', 'JALAN', 'RESET', 'RELAX', 'MAKAN', 'BERLAPAR']),
	captionAutoFit: true,
	Graphics,
	shakeHits: SHAKE_HITS,
	cues: CUES,
	musicUnderSpeech: 0.062,
	musicInGaps: 0.26,
	sfxBus: 0.6,
	sfxUnderSpeech: 0.11,
};
