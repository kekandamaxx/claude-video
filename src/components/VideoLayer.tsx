import React from 'react';
import {AbsoluteFill, Freeze, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import type {Segment, Visual} from '../lib/edl';
import {clamp, pop, shake} from '../lib/anim';
import {EditConfig, useEdit} from '../lib/edit';

/** Source pixels -> canvas for edits with a virtual camera. */
const cameraStyle = (e: EditConfig, s: Segment, f: number): React.CSSProperties => {
	const c = e.camera!(s, f);
	return {width: e.cameraSource!.width, height: e.cameraSource!.height, position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${-c.x * c.s}px, ${-c.y * c.s}px) scale(${c.s})`};
};

const CameraClip: React.FC<{src: string; seg: Segment; first: boolean}> = ({src, seg, first}) => {
	const e = useEdit();
	const f = useCurrentFrame();
	const blur = first || seg.cut === 'clean' ? 0 : interpolate(f, [0, 5], [7, 0], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden', filter: blur ? `blur(${blur}px)` : undefined}}>
			<div style={cameraStyle(e, seg, f)}>
				<OffthreadVideo src={src} muted trimBefore={seg.srcFrom} trimAfter={seg.srcFrom + seg.len} style={{width: '100%', height: '100%'}} />
			</div>
		</AbsoluteFill>
	);
};

const Clip: React.FC<{src: string; srcFrom: number; len: number; zoomFrom: number; zoomTo: number; originY: number; originX?: number; punchIn?: boolean; first: boolean; visual?: Visual; preview?: boolean}> = ({src, srcFrom, len, zoomFrom, zoomTo, originY, originX = 540, punchIn = true, first, visual, preview}) => {
	const f = useCurrentFrame();
	const from = visual?.kind === 'reel' ? Math.round(visual.srcStart * 30) : srcFrom;
	const drift = interpolate(f, [0, len], [zoomFrom, zoomTo], clamp);
	// Punch-in on every cut: overshoot + motion blur settling in ~6 frames.
	const still = first || !punchIn;
	const p = still ? 1 : pop(f, 0, 14, 0.5);
	const punch = 1 + 0.1 * (1 - p);
	const blur = still ? 0 : interpolate(f, [0, 5], [7, 0], clamp);
	return (
		<AbsoluteFill style={{transform: `scale(${drift * punch})`, transformOrigin: `${originX}px ${originY}px`, filter: `blur(${blur}px)`}}>
			{visual?.kind === 'image' ? (
				<Img src={staticFile(visual.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			) : visual?.kind === 'video' ? (
				<OffthreadVideo src={staticFile(preview ? visual.proxy : visual.master)} muted trimBefore={Math.round(visual.srcStart * 30)} trimAfter={Math.round(visual.srcStart * 30) + len} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			) : (
				<OffthreadVideo src={src} muted trimBefore={from} trimAfter={from + len} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			)}
		</AbsoluteFill>
	);
};

const FaceBoxes: React.FC<{offset: number}> = ({offset}) => {
	const {edl, faces} = useEdit();
	const frame = useCurrentFrame() + offset;
	const s = edl.segmentAt(frame);
	const t = s?.visual?.kind === 'reel' ? s.visual.srcStart + (frame - s.outFrom) / 30 : edl.srcTimeAt(frame);
	if (t === null || (s?.visual && s.visual.kind !== 'reel')) return null;
	const near = faces.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a));
	return (
		<>
			{near.faces.map((b, i) => (
				<div key={i} style={{position: 'absolute', left: b[0], top: b[1], width: b[2], height: b[3], border: '4px solid #00E5FF', borderRadius: 8}} />
			))}
		</>
	);
};

export const VideoLayer: React.FC<{src: string; guides: boolean; preview?: boolean}> = ({src, guides, preview}) => {
	const e = useEdit();
	const frame = useCurrentFrame();
	const sh = shake(frame, e.shakeHits, 14, 7);
	const segs = e.edl.segments;
	const last = segs[segs.length - 1];
	const origin = (s: (typeof segs)[number]) => s.zoomOriginY ?? e.zoomOriginY;
	const outroDim = interpolate(frame, [e.edl.cutEnd, e.edl.cutEnd + 10], [0, 0.35], clamp);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px) scale(1.03)`, filter: 'contrast(1.08) saturate(1.16) brightness(1.02)'}}>
				{segs.map((s, i) => (
					<Sequence key={s.id} from={s.outFrom} durationInFrames={s.len} name={`clip:${s.id}`}>
						{e.camera ? <CameraClip src={staticFile(src)} seg={s} first={i === 0} /> : <Clip src={staticFile(src)} srcFrom={s.srcFrom} len={s.len} zoomFrom={s.zoomFrom} zoomTo={s.zoomTo} originY={origin(s)} originX={s.zoomOriginX} punchIn={s.cut !== 'clean'} first={i === 0} visual={s.visual} preview={preview} />}
						{guides && !e.camera ? <AbsoluteFill style={{transform: `scale(${s.zoomTo})`, transformOrigin: `${s.zoomOriginX ?? 540}px ${origin(s)}px`}}><FaceBoxes offset={s.outFrom} /></AbsoluteFill> : null}
					</Sequence>
				))}
				{/* Outro: hold the last frame under the end card. */}
				<Sequence from={e.edl.cutEnd} name="outro-freeze">
					<Freeze frame={last.len - 1}>
						{e.camera ? <CameraClip src={staticFile(src)} seg={last} first /> : <Clip src={staticFile(src)} srcFrom={last.srcFrom} len={last.len} zoomFrom={last.zoomFrom} zoomTo={last.zoomTo} originY={origin(last)} originX={last.zoomOriginX} first visual={last.visual} preview={preview} />}
					</Freeze>
				</Sequence>
			</AbsoluteFill>
			{/* Grade: vignette + darker sky band so top graphics read on bright clouds. */}
			<AbsoluteFill style={{opacity: e.shade ?? 1, background: 'radial-gradient(ellipse 85% 70% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)'}} />
			<AbsoluteFill style={{opacity: e.shade ?? 1, background: 'linear-gradient(180deg, rgba(6,12,32,0.55) 0%, rgba(6,12,32,0.25) 28%, rgba(6,12,32,0) 36%, rgba(6,12,32,0) 58%, rgba(6,12,32,0.35) 74%, rgba(6,12,32,0.5) 100%)'}} />
			<AbsoluteFill style={{background: '#000', opacity: outroDim}} />
		</AbsoluteFill>
	);
};

/** White flash on each hard cut (not the first frame). */
export const CutFlash: React.FC = () => {
	const {edl} = useEdit();
	const frame = useCurrentFrame();
	let o = 0;
	for (const s of edl.segments.slice(1)) if ((s.cut ?? 'flash') === 'flash' && frame >= s.outFrom) o = Math.max(o, interpolate(frame, [s.outFrom, s.outFrom + 4], [0.55, 0], clamp));
	return <AbsoluteFill style={{background: '#fff', opacity: o, mixBlendMode: 'screen'}} />;
};

/** QA pass: every detected face (conf >= 0.7, h < 320 px) as a white box, with the same
 *  zoom/shake transform the video gets, on black. Compared against the overlay pass. */
export const FaceMask: React.FC = () => {
	const e = useEdit();
	const frame = useCurrentFrame();
	const sh = shake(frame, e.shakeHits, 14, 7);
	const s = e.edl.segmentAt(frame);
	if (!s || (s.visual && s.visual.kind !== 'reel')) return null; // B-roll / stills carry no detected faces
	const f = frame - s.outFrom;
	const drift = interpolate(f, [0, s.len], [s.zoomFrom, s.zoomTo], clamp);
	const p = s.outFrom === 0 || s.cut === 'clean' ? 1 : pop(f, 0, 14, 0.5);
	const z = drift * (1 + 0.1 * (1 - p));
	const t = s.visual?.kind === 'reel' ? s.visual.srcStart + f / 30 : (s.srcFrom + f) / 30;
	const near = e.faces.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a));
	return (
		<AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px) scale(1.03)`}}>
			<AbsoluteFill style={e.camera ? cameraStyle(e, s, f) : {transform: `scale(${z})`, transformOrigin: `${s.zoomOriginX ?? 540}px ${s.zoomOriginY ?? e.zoomOriginY}px`}}>
				{near.faces
					.filter((b) => b[4] >= 0.7 && b[3] < (e.maxFaceHeight ?? 320))
					.map((b, i) => (
						<div key={i} style={{position: 'absolute', left: b[0], top: b[1], width: b[2], height: b[3], background: '#fff'}} />
					))}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
