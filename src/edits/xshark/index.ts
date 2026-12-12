import {EDL} from './edl';
import {Fx, Graphics, SHAKE_HITS, T} from './Graphics';
import faces from './faces.json';
import type {Cue, EditConfig} from '../../lib/edit';

// Music: Mixkit "A Game" (id 80), 170 BPM, bars every 1.4118 s from 0.07 s; its own fade-out
// starts at 91.8 s. The bed is offset so bar 59 (83.37 s) lands on the goal and the
// fade-out falls under the end card.
const BAR = (60 / 170) * 4;
const GOAL_BAR = 0.07 + 59 * BAR;
const MUSIC_TRIM = Math.round(GOAL_BAR * 30) - T.goal;

// SFX cues: `at` is the output frame where the file's transient lands (HIT table in
// AudioLayer). Effects on top of words are side-chained down by the SFX bus.
const CUES: Cue[] = [
	// Hook: defend/attack toggle, "ORANG LAIN!" stamp, coach OK
	{sfx: 'pop_light', at: T.hook + 2, vol: 0.35},
	{sfx: 'tick', at: T.defend1, vol: 0.3},
	{sfx: 'tick', at: T.attack1, vol: 0.3},
	{sfx: 'tick', at: T.defend2, vol: 0.3},
	{sfx: 'tick', at: T.attack2, vol: 0.3},
	{sfx: 'pop_hard', at: T.masukAttack, vol: 0.4},
	{sfx: 'vinyl_stop', at: T.lain - 2, vol: 0.4, dur: 22},
	{sfx: 'impact_fast', at: T.lain - 1, vol: 0.35},
	{sfx: 'bells', at: T.okey, vol: 0.3, dur: 30},
	// Title stinger (HyperFrames): rewind into the flashback, fin sweep, logo slam, pills
	{sfx: 'rewind_fast', at: T.title, vol: 0.5},
	{sfx: 'shutter', at: T.title, vol: 0.45},
	{sfx: 'whoosh_cine', at: T.title + 14, vol: 0.45},
	{sfx: 'impact_trailer', at: T.title + 28, vol: 0.4, dur: 50},
	{sfx: 'pop_light', at: T.title + 38, vol: 0.35},
	{sfx: 'pop_light', at: T.title + 44, vol: 0.3},
	{sfx: 'pop_light', at: T.title + 47, vol: 0.3},
	{sfx: 'swoosh_accent', at: T.title + 74, vol: 0.35},
	// Tip #1
	{sfx: 'pop_hard', at: T.duduk - 2, vol: 0.35},
	{sfx: 'pop_hard', at: T.dapat - 2, vol: 0.35},
	{sfx: 'swoosh_wind', at: T.turn2, vol: 0.4},
	// Huddle time + tactics board
	{sfx: 'whistle', at: T.walk + 3, vol: 0.45},
	{sfx: 'zoom_impact', at: T.walk + 6, vol: 0.35},
	{sfx: 'sweep_small', at: T.h0, vol: 0.35},
	{sfx: 'swoosh_accent', at: T.beratSini - 4, vol: 0.3},
	{sfx: 'tick', at: T.tinggal, vol: 0.3},
	{sfx: 'swoosh_accent', at: T.beratkan - 4, vol: 0.3},
	{sfx: 'sweep_small', at: T.keluar - 4, vol: 0.3},
	{sfx: 'pop_light', at: T.depan - 3, vol: 0.3},
	{sfx: 'whoosh_fast', at: T.tarik + 6, vol: 0.35},
	{sfx: 'bass_hit', at: T.wallKeluar, vol: 0.3},
	{sfx: 'swoosh_accent', at: T.taktikal - 6, vol: 0.3},
	// Chant: camera snapshot + polaroid drop
	{sfx: 'shutter', at: T.chant, vol: 0.55},
	{sfx: 'swoosh_wind', at: T.chant + 6, vol: 0.3},
	{sfx: 'pop_light', at: T.chant + 22, vol: 0.3},
	// Not a serious game
	{sfx: 'whoosh_fast', at: T.circle, vol: 0.35},
	{sfx: 'glitch_break', at: T.circle + 14, vol: 0.2},
	{sfx: 'bass_drum', at: T.circle + 24, vol: 0.4},
	// 2-minute suspension timer
	{sfx: 'swoosh_accent', at: T.gantung - 10, vol: 0.3},
	{sfx: 'tick', at: T.duaMinit, vol: 0.35},
	{sfx: 'tick', at: T.gantung2 + 4, vol: 0.3},
	{sfx: 'tick', at: T.gantung2 + 12, vol: 0.3},
	{sfx: 'buzzer', at: T.satuMinit + 2, vol: 0.15, dur: 12},
	// Tip #2: jump timing
	{sfx: 'whoosh_fast', at: T.bench, vol: 0.35},
	{sfx: 'glitch_break', at: T.awal + 2, vol: 0.18},
	{sfx: 'sweep_small', at: T.diaLompat1 - 2, vol: 0.25},
	{sfx: 'sweep_small', at: T.diaLompat2 - 2, vol: 0.25},
	{sfx: 'bass_hit', at: T.stay - 2, vol: 0.35},
	// Coach hype, game on, build-up, goal
	{sfx: 'pop_hard', at: T.clap, vol: 0.35},
	{sfx: 'cheer_short', at: T.clap + 6, vol: 0.18, dur: 60},
	{sfx: 'whistle', at: T.gameon + 2, vol: 0.5},
	{sfx: 'zoom_impact', at: T.gameon + 4, vol: 0.35},
	{sfx: 'heartbeat', at: T.build + 40, vol: 0.25, dur: 120},
	{sfx: 'riser', at: T.goal - 1, vol: 0.3},
	{sfx: 'impact_fast', at: T.goal, vol: 0.5},
	{sfx: 'bass_drum', at: T.goal, vol: 0.45},
	{sfx: 'cheer_big', at: T.goal + 4, vol: 0.32, dur: 150, fadeIn: 6},
	{sfx: 'pop_light', at: T.goal + 24, vol: 0.35},
	// End card (HyperFrames)
	{sfx: 'swoosh_wind', at: T.outro + 3, vol: 0.35},
	{sfx: 'impact_trailer', at: T.outro + 14, vol: 0.35, dur: 60},
	{sfx: 'bells', at: T.outro + 32, vol: 0.3, dur: 60},
];

// Natural sound (chant, clapping, goal) has no captions, so the speech mask does not duck
// the music there; lift those segments a little so the room is heard under the bed.
const natural = ['chant', 'clap', 'gameon', 'goal', 'after'].map((id) => [EDL.seg(id).outFrom, EDL.segEnd(id)] as const);
const voiceGain = (f: number) => (natural.some(([a, b]) => f >= a && f < b) ? 1.25 : 1);

export const xsharkEdit: EditConfig = {
	id: 'xshark',
	edl: EDL,
	faces,
	media: {
		master: 'xshark/video/master.mp4',
		proxy: 'xshark/video/proxy.mp4',
		voice: 'xshark/audio/voice.wav',
		music: 'shared/music/xshark_bed.wav',
		musicTrimFrames: MUSIC_TRIM,
	},
	captionY: 1335,
	zoomOriginY: 1000,
	captionKeys: new Set(['DEFEND', 'ATTACK', 'LAIN', 'OKEY', 'DUDUK', 'DEPAN', 'TURN', 'BOLA', 'BERAT', 'TINGGAL', 'BERATKAN', 'SANA', 'KELUAR', 'WALL', 'TAKTIKAL', 'BIASA', 'GANTUNG', 'MINIT', 'AWAL', 'LOMPAT', 'STAY', 'DULU']),
	captionAutoFit: true,
	maxFaceHeight: 340,
	Graphics,
	Fx,
	shakeHits: SHAKE_HITS,
	cues: CUES,
	voiceGain,
	musicUnderSpeech: 0.08, // noisy court audio: keep the bed well under the words
	musicInGaps: 0.3,
	sfxBus: 0.55,
};
