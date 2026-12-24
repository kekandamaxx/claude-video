import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {clamp, pop, shake, window01} from '../../lib/anim';
import {C} from '../../lib/theme';
import {coachOnCanvas} from './camera';
import {T} from './moments';

export const SHAKE_HITS = [T.noBase, T.turn, T.base, T.rendah, T.ta1, T.ta2, T.ta3, T.ta4, T.dBase, T.release, T.net];

type P = {l: number[]; r: number[]; hip: number[]; s: number; cx: number; bottom: number};
const mid = (p: P) => [(p.l[0] + p.r[0]) / 2, (p.l[1] + p.r[1]) / 2];
const out = {...clamp, easing: Easing.out(Easing.cubic)};

/** Line under both feet with end ticks: the width of the base. `red` = no base yet. */
const FootLine: React.FC<{p: P; from: number; to: number; color: string; tri?: boolean}> = ({p, from, to, color, tri}) => {
	const f = useCurrentFrame();
	const g = pop(f, from, 12, 0.5);
	const o = window01(f, from, to, 3);
	const [mx, my] = mid(p);
	const pad = 22;
	const ends = [
		[p.l[0] - pad, p.l[1] + 28],
		[p.r[0] + pad, p.r[1] + 28],
	].map(([x, y]) => [mx + (x - mx) * g, my + 28 + (y - my - 28) * g]);
	return (
		<g opacity={o}>
			{tri ? <path d={`M${p.hip[0]} ${p.hip[1]} L${ends[0][0]} ${ends[0][1]} L${ends[1][0]} ${ends[1][1]} Z`} fill={color} fillOpacity={0.26 * g} stroke={color} strokeOpacity={0.9 * g} strokeWidth={5} strokeDasharray="14 10" strokeLinejoin="round" /> : null}
			{[C.navy, color].map((c, i) => (
				<g key={c} stroke={c} strokeWidth={i ? 11 : 21} strokeLinecap="round">
					<line x1={ends[0][0]} y1={ends[0][1]} x2={ends[1][0]} y2={ends[1][1]} />
					<line x1={ends[0][0]} y1={ends[0][1] - 16} x2={ends[0][0]} y2={ends[0][1] + 16} />
					<line x1={ends[1][0]} y1={ends[1][1] - 16} x2={ends[1][0]} y2={ends[1][1] + 16} />
				</g>
			))}
		</g>
	);
};

/** Flat ring on the court around the feet; its arrow heads orbit to show the turn. */
const TurnRing: React.FC<{p: P; from: number; to: number; turns: number}> = ({p, from, to, turns}) => {
	const f = useCurrentFrame();
	const g = pop(f, from, 12, 0.5);
	const [mx, my] = mid(p);
	const rx = 150 * g;
	const ry = 44 * g;
	const a0 = interpolate(f, [from, to], [0, turns * Math.PI * 2], clamp);
	const pt = (a: number) => [mx + Math.cos(a) * rx, my + 14 + Math.sin(a) * ry];
	const arc = (a: number, len: number) => Array.from({length: 25}, (_, i) => pt(a - len + (len * i) / 24).map((v) => v.toFixed(1)).join(' ')).join(' L');
	return (
		<g opacity={window01(f, from, to, 4)}>
			{[0, Math.PI].map((k) => {
				const a = -(a0 + k); // to the coach's left, the way he spins
				const [hx, hy] = pt(a);
				const [qx, qy] = pt(a + 0.12);
				const th = Math.atan2(hy - qy, hx - qx);
				const head = [0, 2.5, -2.5].map((d) => [hx + Math.cos(th + d) * (d ? 30 : 34), hy + Math.sin(th + d) * (d ? 22 : 20)].join(' ')).join(' L');
				return (
					<g key={k} fill="none" strokeLinecap="round" strokeLinejoin="round">
						{[C.navy, C.gold].map((c, i) => (
							<g key={c} stroke={c} strokeWidth={i ? 12 : 22}>
								<path d={`M${arc(a + 2.2, 2.2)}`} />
								<path d={`M${head} Z`} fill={C.gold} strokeWidth={i ? 3 : 14} />
							</g>
						))}
					</g>
				);
			})}
		</g>
	);
};

/** Shock ring where a foot lands. */
const Stomp: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
	const f = useCurrentFrame() - at;
	if (f < 0 || f > 12) return null;
	const r = interpolate(f, [0, 12], [12, 96], out);
	const o = interpolate(f, [0, 12], [1, 0], clamp);
	return <ellipse cx={x} cy={y + 14} rx={r} ry={r * 0.32} fill="none" stroke={C.gold} strokeWidth={13 * o + 2} opacity={o} />;
};

/** Curved court arrow from the feet to one side (-1 left, 1 right). */
const SideArrow: React.FC<{p: P; dir: 1 | -1; from: number; hot: number; to: number}> = ({p, dir, from, hot, to}) => {
	const f = useCurrentFrame();
	const [mx, my] = mid(p);
	const g = interpolate(f, [from, from + 9], [0, 1], out);
	const on = f >= hot;
	const k = on ? 1 + 0.12 * (1 - pop(f, hot, 9, 0.4)) : 1;
	const x0 = mx + dir * 70;
	const x1 = mx + dir * 245 * k;
	const y0 = my + 26;
	return (
		<g opacity={window01(f, from, to, 4) * (on ? 1 : 0.55)} fill="none" strokeLinecap="round" strokeLinejoin="round">
			{[C.navy, on ? C.green : C.white].map((c, i) => (
				<g key={i} stroke={c} strokeWidth={i ? 13 : 24}>
					<path d={`M${x0} ${y0} Q${(x0 + x1) / 2} ${y0 + 34} ${x1} ${y0 - 8}`} pathLength={100} strokeDasharray="100" strokeDashoffset={100 * (1 - g)} />
					{g > 0.85 ? <path d={`M${x1 - dir * 30} ${y0 - 26} L${x1 + dir * 8} ${y0 - 11} L${x1 - dir * 22} ${y0 + 22}`} /> : null}
				</g>
			))}
		</g>
	);
};

/** Drop arrow beside the hips: weight goes down. */
const DropArrow: React.FC<{p: P; from: number; to: number}> = ({p, from, to}) => {
	const f = useCurrentFrame();
	const g = interpolate(f, [from, from + 7], [0, 1], out);
	const x = p.r[0] + 105;
	const y = p.hip[1] - 60;
	const y1 = y + 150 * g;
	return (
		<g opacity={window01(f, from, to, 3)} fill="none" strokeLinecap="round" strokeLinejoin="round">
			{[C.navy, C.gold].map((c, i) => (
				<g key={c} stroke={c} strokeWidth={i ? 15 : 27}>
					<line x1={x} y1={y} x2={x} y2={y1} />
					<path d={`M${x - 32} ${y1 - 32} L${x} ${y1} L${x + 32} ${y1 - 32}`} />
				</g>
			))}
		</g>
	);
};

/** Graphics that stick to the coach: drawn at his tracked feet and hips, never at the head. */
const Tracked: React.FC = () => {
	const f = useCurrentFrame();
	const p = coachOnCanvas(f);
	if (!p) return null;
	const inn = (a: number, b: number) => f >= a && f < b;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			{inn(T.takde, T.hookEnd) ? <FootLine p={p} from={T.noBase - 3} to={T.hookEnd} color={C.red} /> : null}
			{inn(T.kilas, T.kilasEnd) ? <TurnRing p={p} from={T.kilas + 2} to={T.kilasEnd} turns={1.5} /> : null}
			{inn(T.base1, T.base2) ? <FootLine p={p} from={T.base - 3} to={T.base2 + 9} color={C.gold} tri /> : null}
			{inn(T.base2, T.base2End) ? <FootLine p={p} from={T.base2 - 20} to={T.base2End} color={C.gold} tri /> : null}
			{inn(T.base2, T.base2End) ? <DropArrow p={p} from={T.base2 + 5} to={T.base2End} /> : null}
			{inn(T.sana - 10, T.pilihEnd) ? <SideArrow p={p} dir={-1} from={T.sana - 8} hot={T.sana} to={T.pilihEnd} /> : null}
			{inn(T.sana - 10, T.pilihEnd) ? <SideArrow p={p} dir={1} from={T.sana - 8} hot={T.sini} to={T.pilihEnd} /> : null}
			{[T.ta1, T.ta3].map((t) => <Stomp key={t} at={t} x={p.r[0]} y={p.r[1]} />)}
			{[T.ta2, T.ta4].map((t) => <Stomp key={t} at={t} x={p.l[0]} y={p.l[1]} />)}
			{inn(T.slow, T.dTurn) ? <FootLine p={p} from={T.dBase - 4} to={T.dTurn + 2} color={C.gold} tri /> : null}
			{inn(T.dTurn, T.shootSeg) ? <TurnRing p={p} from={T.dTurn} to={T.shootSeg} turns={0.7} /> : null}
		</svg>
	);
};

/** Tracked graphics follow the template's shake and overscan; the HyperFrames overlay
 *  (hyperframes/base, rendered by scripts/base/overlay.sh) sits in the band above every head. */
export const Graphics: React.FC = () => {
	const f = useCurrentFrame();
	const v = shake(f, SHAKE_HITS, 14, 7);
	const sh = shake(f, SHAKE_HITS, 6, 6);
	return (
		<>
			<AbsoluteFill style={{clipPath: 'inset(250px 120px 480px 60px)'}}>
				<AbsoluteFill style={{transform: `translate(${v.x}px, ${v.y}px) scale(1.03)`}}>
					<Tracked />
				</AbsoluteFill>
			</AbsoluteFill>
			<AbsoluteFill style={{clipPath: 'inset(250px 120px 480px 60px)'}}>
				<OffthreadVideo transparent muted src={staticFile('base/video/overlay.webm')} style={{width: 1080, height: 1920, transform: `translate(${sh.x}px, ${sh.y}px)`}} />
			</AbsoluteFill>
		</>
	);
};
