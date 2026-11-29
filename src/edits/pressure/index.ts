import {EDL} from './edl';
import {Graphics, SHAKE_HITS, T} from './Graphics';
import faces from './faces.json';
import type {Cue, EditConfig} from '../../lib/edit';

// SFX cues: `at` is the output frame where the file's transient lands (HIT table in
// AudioLayer). Anything that lands on a word is side-chained down by the SFX bus.
const CUES: Cue[] = [
	// Hook: FITNESS whip, JANGAN LAWAN stamp, ASKAR badge
	{sfx: 'whoosh_fast', at: 2, vol: 0.4},
	{sfx: 'impact_trailer', at: 1, vol: 0.3, dur: 40},
	{sfx: 'impact_fast', at: T.jangan, vol: 0.5},
	{sfx: 'bass_hit', at: T.kalah, vol: 0.3},
	{sfx: 'zoom_impact', at: T.askar, vol: 0.45},
	// VS beat (no voice): riser into a trailer hit
	{sfx: 'riser', at: T.vs, vol: 0.22},
	{sfx: 'impact_trailer', at: T.vs, vol: 0.55, dur: 50},
	{sfx: 'swoosh_accent', at: T.vs + 10, vol: 0.3},
	{sfx: 'glitch_break', at: T.techWord + 4, vol: 0.22},
	{sfx: 'pop_hard', at: T.korangAda + 1, vol: 0.45},
	// friendly match scoreboard
	{sfx: 'whoosh_cine', at: T.friendly, vol: 0.35},
	{sfx: 'tick', at: T.satu, vol: 0.35},
	{sfx: 'bass_drum', at: T.point + 2, vol: 0.3},
	// main santai -> technical
	{sfx: 'swoosh_wind', at: T.santai + 2, vol: 0.3},
	{sfx: 'pop_light', at: T.technical, vol: 0.4},
	// buat benda yang sama -> DON'T PRESSURE stamp
	{sfx: 'whoosh_fast', at: T.sama, vol: 0.3},
	{sfx: 'swoosh_accent', at: T.buat, vol: 0.25},
	{sfx: 'impact_fast', at: T.dont + 1, vol: 0.45},
	// warning: drop, jangan amalkan
	{sfx: 'whoosh_cine', at: T.warn, vol: 0.35},
	{sfx: 'swoosh_accent', at: T.drop, vol: 0.3},
	{sfx: 'buzzer', at: T.janganAmal - 1, vol: 0.16},
	// 2, 3, 4 kali -> dia boleh baca
	{sfx: 'tick', at: T.dua - 1, vol: 0.4},
	{sfx: 'tick', at: T.tiga - 1, vol: 0.4},
	{sfx: 'tick', at: T.empat - 1, vol: 0.4},
	{sfx: 'zoom_impact', at: T.baca - 2, vol: 0.3},
	{sfx: 'swoosh_wind', at: T.cari, vol: 0.3},
	// take B: defence rules
	{sfx: 'whoosh_hit', at: T.defend, vol: 0.35},
	{sfx: 'swoosh_accent', at: T.defend + 3, vol: 0.25},
	{sfx: 'pop_hard', at: T.pergi - 2, vol: 0.35},
	{sfx: 'swoosh_accent', at: T.tak - 3, vol: 0.25},
	{sfx: 'buzzer', at: T.janganD - 2, vol: 0.16},
	{sfx: 'whoosh_fast', at: T.charge, vol: 0.35},
	{sfx: 'impact_fast', at: T.chargeWord, vol: 0.5},
	// Iman, boleh main?
	{sfx: 'swoosh_accent', at: T.iman + 2, vol: 0.3},
	{sfx: 'pop_light', at: T.imanWord - 2, vol: 0.4},
	{sfx: 'whoosh_fast', at: T.keluar, vol: 0.25},
	{sfx: 'swoosh_wind', at: T.boleh, vol: 0.3},
	{sfx: 'heartbeat', at: T.boleh + 6, vol: 0.3},
	// climax: tanam dia -> MARUAH ADIK-BERADIK JAGA
	{sfx: 'heartbeat', at: T.tanam + 2, vol: 0.5},
	{sfx: 'riser', at: T.maruah, vol: 0.2},
	{sfx: 'impact_trailer', at: T.maruah, vol: 0.5, dur: 45},
	{sfx: 'bass_hit', at: T.jaga, vol: 0.45},
	// closer + end card
	{sfx: 'whoosh_cine', at: T.ingat, vol: 0.35},
	{sfx: 'pop_light', at: T.ingat + 2, vol: 0.35},
	{sfx: 'impact_fast', at: T.simplePressure, vol: 0.45},
	{sfx: 'swoosh_accent', at: T.simplePressure + 6, vol: 0.3},
	{sfx: 'crowd', at: T.outro - 4, vol: 0.18, trim: 4.5, fadeIn: 8},
	{sfx: 'bass_drum', at: T.outro + 2, vol: 0.35},
];

export const pressureEdit: EditConfig = {
	id: 'pressure',
	edl: EDL,
	faces,
	media: {
		master: 'pressure/video/master.mp4',
		proxy: 'pressure/video/proxy.mp4',
		voice: 'pressure/audio/voice.wav',
		music: 'shared/music/epical_drums_02.wav',
		musicTrimFrames: 61, // first drum hit (2.04 s) lands on "Fitness"
	},
	captionY: 745,
	zoomOriginY: 1060,
	captionKeys: new Set(['FITNESS', 'LAWAN', 'KALAH', 'ASKAR', 'TECHNICAL', 'ADA', 'FRIENDLY', 'MATCH', 'SATU', 'POINT', 'SANTAI', 'SAMA', 'PRESSURE', 'DROP', 'JANGAN', 'AMALKAN', 'DUA', 'TIGA', 'EMPAT', 'BACA', 'CARI', 'PANJAT', 'PERGI', 'CHARGE', 'IMAN', 'KELUAR', 'BOLEH', 'TANAM', 'MARUAH', 'ADIK-BERADIK', 'JAGA', 'INGAT', 'SIMPLE']),
	captionAutoFit: true,
	maxFaceHeight: 320,
	Graphics,
	shakeHits: SHAKE_HITS,
	cues: CUES,
	musicUnderSpeech: 0.09,
	musicInGaps: 0.3,
	sfxBus: 0.55,
};
