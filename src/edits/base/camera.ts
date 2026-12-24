import {Easing, interpolate} from 'remotion';
import {clamp, pop} from '../../lib/anim';
import type {Segment} from '../../lib/edl';
import {DEFS, EDL} from './edl';
import track from './track.json';

/** The coach on one reel frame, in reel pixels (scripts/base/track.py). */
export type Coach = {cx: number; top: number; bottom: number; headX: number; headY: number; lx: number; ly: number; rx: number; ry: number; hipX: number; hipY: number};
const FRAMES = track.frames as (number[] | null)[];
export const coachAt = (reelFrame: number): Coach => {
	let f = Math.max(0, Math.min(reelFrame, FRAMES.length - 1));
	for (let d = 0; d < 60 && !FRAMES[f]; d++) f = FRAMES[reelFrame - d] ? reelFrame - d : FRAMES[reelFrame + d] ? reelFrame + d : f;
	const v = FRAMES[f];
	if (!v) throw new Error(`no coach near reel frame ${reelFrame}`);
	const [cx, top, bottom, headX, headY, lx, ly, rx, ry, hipX, hipY] = v;
	return {cx, top, bottom, headX, headY, lx, ly, rx, ry, hipX, hipY};
};

export const REEL = {width: 1440, height: 2560};
const K = 2; // source px -> reel px

/** Crop for a frame of a segment: canvas = (reel - {x, y}) * s. Includes the punch-in on the cut. */
export const camera = (seg: Segment, f: number) => {
	const c = DEFS.find((d) => d.id === seg.id)!.cam;
	const p = coachAt(seg.srcFrom + f);
	const go = c.to ? (c.over ? interpolate(f, [0, c.over], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)}) : 1) : 0;
	const wide = c.to && c.over ? go : interpolate(f, [0, seg.len], [0, 1], clamp);
	const still = seg.outFrom === 0 || seg.cut === 'clean';
	const punch = still ? 1 : 1 + 0.09 * (1 - pop(f, 0, 14, 0.5));
	const w = (K * (c.w[0] + (c.w[1] - c.w[0]) * wide)) / punch;
	const s = 1080 / w;
	const px = p.cx + ((c.to ? c.to[0] * K : p.cx) - p.cx) * go;
	const py = p.top + ((c.to ? c.to[1] * K : p.top) - p.top) * go;
	const x = Math.max(0, Math.min(px - (540 + (c.dx ?? 0)) / s, REEL.width - w));
	const y = Math.max(0, Math.min(py - (c.ay ?? 800) / s, REEL.height - 1920 / s));
	return {x, y, s};
};

/** The coach on an output frame, in canvas pixels (before the template's shake/overscan). */
export const coachOnCanvas = (frame: number) => {
	const seg = EDL.segmentAt(frame);
	if (!seg) return null;
	const f = frame - seg.outFrom;
	const {x, y, s} = camera(seg, f);
	const p = coachAt(seg.srcFrom + f);
	const X = (v: number) => (v - x) * s;
	const Y = (v: number) => (v - y) * s;
	return {s, headX: X(p.headX), headY: Y(p.headY), l: [X(p.lx), Y(p.ly)], r: [X(p.rx), Y(p.ry)], hip: [X(p.hipX), Y(p.hipY)], cx: X(p.cx), top: Y(p.top), bottom: Y(p.bottom)};
};
