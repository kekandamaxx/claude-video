import React from 'react';
import {AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {EDL} from './edl';
import {C, FONT_DISPLAY, FONT_UI} from '../../lib/theme';
import {clamp, easeIn, pop, window01} from '../../lib/anim';
import {Ball, Check, Display, Pill, RotateIcon, TopZone} from '../../components/ui';

const {at, seg, segEnd} = EDL;
const start = (id: string) => seg(id).outFrom;

// X-Shark palette (jersey: yellow body, rainbow sleeve stripes).
const Y = '#FFD400';
const PINK = '#FF3EA5';
const CYAN = '#16C7F2';
const LIME = '#9BE22D';
const ORANGE = '#FF8A1F';
const BLUE = '#3D5AFE';
const RAINBOW = [PINK, ORANGE, Y, LIME, CYAN, BLUE];

// ---------------------------------------------------------------- key moments (output frames)
export const T = {
	hook: start('hook'),
	defend1: at('hook', 17.21),
	attack1: at('hook', 17.45),
	defend2: at('hook', 17.69),
	attack2: at('hook', 17.97),
	masukAttack: at('hook', 18.5),
	defendOL: at('hook', 19.28),
	lain: at('hook', 19.7),
	okey: at('hook', 20.11),
	hookEnd: segEnd('hook'),
	title: start('title'),
	titleEnd: segEnd('title'),
	duduk: at('duduk', 13.87),
	dapat: at('duduk', 15.41),
	turn1: at('duduk', 14.77),
	turn2: at('duduk', 16.07),
	dudukEnd: segEnd('duduk'),
	walk: start('walk'),
	walkEnd: segEnd('walk'),
	h0: start('h0'),
	beratSini: at('h0', 29.75),
	tinggal: at('h0', 31.52),
	ha: start('ha'),
	beratkan: at('ha', 39.85),
	hb: start('hb'),
	keluar: at('hb', 44.82),
	hc: start('hc'),
	depan: at('hc', 50.03),
	tarik: at('hc', 51.05),
	wallKeluar: at('hc', 51.89),
	hd: start('hd'),
	belakang: at('hd', 55.63),
	taktikal: at('hd', 57.45),
	hdEnd: segEnd('hd'),
	chant: start('chant'),
	chantEnd: segEnd('chant'),
	circle: start('circle'),
	circleEnd: segEnd('circle'),
	gantung: at('gantung', 100.56),
	duaMinit: at('gantung', 100.96),
	gantung2: start('gantung2'),
	satuMinit: at('gantung2', 103.04),
	gantungEnd: segEnd('gantung2'),
	bench: start('bench'),
	awal: at('bench', 106.53),
	diaLompat1: at('bench', 108.15),
	kauLompat1: at('bench', 108.85),
	diaLompat2: at('bench', 110.07),
	stay: at('bench', 110.35),
	benchEnd: segEnd('bench'),
	clap: start('clap'),
	clapEnd: segEnd('clap'),
	gameon: start('gameon'),
	gameonEnd: segEnd('gameon'),
	build: start('build'),
	goal: at('goal', 152.55),
	goalEnd: segEnd('goal'),
	after: start('after'),
	outro: EDL.cutEnd,
	end: EDL.totalFrames,
};

export const SHAKE_HITS = [T.defendOL + 1, T.turn2 + 1, T.wallKeluar + 1, T.stay + 1, T.goal + 1, T.goal + 6];

// ---------------------------------------------------------------- shared bits
const Stripe: React.FC<{w: number; h?: number; progress?: number; style?: React.CSSProperties}> = ({w, h = 14, progress = 1, style}) => (
	<div style={{width: w, height: h, borderRadius: h / 2, overflow: 'hidden', display: 'flex', transform: `scaleX(${progress})`, boxShadow: '0 6px 14px rgba(0,0,0,0.35)', ...style}}>
		{RAINBOW.map((c) => (
			<div key={c} style={{flex: 1, background: c}} />
		))}
	</div>
);

const Stamp: React.FC<{text: string; color: string; frame: number; from: number; size?: number; rot?: number}> = ({text, color, frame, from, size = 92, rot = -6}) => {
	if (frame < from) return null;
	const k = pop(frame, from, 9, 0.7);
	return (
		<div
			style={{
				padding: '2px 26px',
				border: `8px solid ${color}`,
				borderRadius: 16,
				background: 'rgba(255,255,255,0.95)',
				color,
				fontFamily: FONT_DISPLAY,
				fontSize: size,
				letterSpacing: 2,
				lineHeight: 1.1,
				transform: `rotate(${rot}deg) scale(${1.35 - 0.35 * k})`,
				opacity: Math.min(1, k * 1.6),
				boxShadow: '0 12px 28px rgba(0,0,0,0.4)',
				whiteSpace: 'nowrap',
			}}
		>
			{text}
		</div>
	);
};

const Chip: React.FC<{children: React.ReactNode; on: number; frame: number; bg?: string; color?: string; size?: number}> = ({children, on, frame, bg = C.navySoft, color = C.white, size = 40}) => {
	const k = frame >= on ? pop(frame, on, 10, 0.5) : 0;
	return (
		<div style={{padding: '10px 20px', borderRadius: 16, background: bg, color, fontFamily: FONT_DISPLAY, fontSize: size, letterSpacing: 1, textTransform: 'uppercase', transform: `scale(${k})`, opacity: k > 0.02 ? 1 : 0, boxShadow: '0 8px 20px rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>
			{children}
		</div>
	);
};

const Arrow: React.FC<{frame: number; on: number}> = ({frame, on}) => {
	const k = frame >= on ? easeIn(frame, on, 6) : 0;
	return (
		<svg width={44} height={44} viewBox="0 0 100 100" style={{opacity: k, transform: `translateX(${(1 - k) * -14}px)`}}>
			<path d="M10 50 H78 M56 24 L84 50 L56 76" stroke={Y} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
};

// ---------------------------------------------------------------- 1. hook: defend / attack toggle
const Hook: React.FC<{frame: number}> = ({frame}) => {
	if (frame >= T.hookEnd) return null;
	const words = [T.defend1, T.attack1, T.defend2, T.attack2];
	const lastWord = words.filter((w) => frame >= w).length;
	const toggling = frame >= T.defend1 && frame < T.masukAttack;
	const lit = (row: 'D' | 'A') => {
		if (frame >= T.masukAttack) return row === 'A';
		if (!toggling) return false;
		return (lastWord % 2 === 1) === (row === 'D');
	};
	const enter = pop(frame, 2, 12, 0.5);
	const Row: React.FC<{label: string; row: 'D' | 'A'}> = ({label, row}) => {
		const on = lit(row);
		const checked = row === 'A' && frame >= T.masukAttack;
		return (
			<div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '8px 22px', borderRadius: 18, background: on ? Y : 'rgba(10,22,51,0.82)', transform: `scale(${on ? 1.04 : 1})`, boxShadow: on ? `0 0 18px ${Y}AA` : '0 8px 18px rgba(0,0,0,0.35)', width: 450}}>
				<div style={{width: 56, height: 56, borderRadius: 12, border: `6px solid ${on ? C.navy : C.white}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					{checked ? <Check size={50} progress={easeIn(frame, T.masukAttack, 7)} /> : null}
				</div>
				<span style={{fontFamily: FONT_DISPLAY, fontSize: 74, color: on ? C.navy : C.white, letterSpacing: 2}}>{label}</span>
			</div>
		);
	};
	return (
		<TopZone style={{alignItems: 'flex-start', justifyContent: 'flex-start', paddingTop: 6}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 12, transform: `scale(${enter})`, transformOrigin: 'left center'}}>
				<Pill bg={C.red} style={{fontSize: 26}}>Pre-game</Pill>
				<Pill bg={Y} color={C.navy} style={{fontSize: 26}}>Jawatan apa?</Pill>
			</div>
			<div style={{position: 'relative', marginTop: 18, marginLeft: 26, display: 'flex', flexDirection: 'column', gap: 12, transform: `scale(${enter})`, transformOrigin: 'left center', opacity: Math.min(1, enter * 1.5)}}>
				<Row label="Defend" row="D" />
				<Row label="Attack" row="A" />
				{/* "Defend orang lain" -> stamp across the DEFEND row */}
				<div style={{position: 'absolute', left: 200, top: 2}}>
					<Stamp text="ORANG LAIN!" color={C.red} frame={frame} from={T.lain - 2} size={66} rot={-7} />
				</div>
				{frame >= T.okey ? (
					<div style={{position: 'absolute', left: 478, top: 100, transform: `scale(${pop(frame, T.okey, 10, 0.5)})`, transformOrigin: 'left center'}}>
						<Pill bg={LIME} color={C.navy} style={{fontSize: 30, whiteSpace: 'nowrap'}}>Coach: OK</Pill>
					</div>
				) : null}
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 2. title stinger (HyperFrames render) + flashback look
const Title: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.title - 2 || frame >= T.titleEnd) return null;
	return (
		<>
			<Sequence from={T.title} durationInFrames={T.titleEnd - T.title} name="hf:title" layout="none">
				<AbsoluteFill>
					<OffthreadVideo src={staticFile('xshark/hf/title.mov')} transparent muted />
				</AbsoluteFill>
			</Sequence>
		</>
	);
};

/** Warm film tint + scanlines on the title shot only (the "flashback"). */
const FlashbackTint: React.FC<{frame: number}> = ({frame}) => {
	const v = window01(frame, T.title, T.titleEnd, 6);
	if (v <= 0) return null;
	return (
		<>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,170,60,0.18), rgba(255,90,140,0.12))', mixBlendMode: 'screen', opacity: v}} />
			<AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0 2px, rgba(0,0,0,0) 2px 6px)', opacity: v * 0.8}} />
		</>
	);
};

// ---------------------------------------------------------------- 3. tip #1: duduk depan -> dapat bola -> turn
const Duduk: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.title + 70 || frame >= T.dudukEnd) return null;
	const head = pop(frame, T.titleEnd - 4, 12, 0.5);
	const out = interpolate(frame, [T.dudukEnd - 4, T.dudukEnd], [1, 0], clamp);
	return (
		<TopZone style={{opacity: out}}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, transform: `scale(${head})`}}>
					<Ball size={64} rotate={frame * 6} />
					<Display size={74} color={Y}>Tip coach #1</Display>
				</div>
				<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
					<Chip on={T.duduk - 2} frame={frame} size={42}>Duduk depan</Chip>
					<Arrow frame={frame} on={T.dapat - 4} />
					<Chip on={T.dapat - 2} frame={frame} size={42}>Dapat bola</Chip>
					<Arrow frame={frame} on={T.turn2 - 4} />
					<div style={{display: 'flex', alignItems: 'center', gap: 4}}>
						<Chip on={T.turn1 - 2} frame={frame} bg={Y} color={C.navy} size={50}>Turn!</Chip>
						{frame >= T.turn1 ? <RotateIcon size={64} rotate={interpolate(frame, [T.turn2 - 4, T.turn2 + 8], [0, 360], clamp)} /> : null}
					</div>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 4. bridge: huddle time
const Walk: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.walk || frame >= T.walkEnd) return null;
	const v = window01(frame, T.walk, T.walkEnd, 5);
	const k = pop(frame, T.walk + 3, 9, 0.6);
	return (
		<TopZone style={{opacity: v}}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
				<Pill bg={C.red} dot style={{fontSize: 30, transform: `scale(${pop(frame, T.walk, 12)})`}}>Stand by</Pill>
				<Display size={128} color={Y} style={{transform: `scale(${1.25 - 0.25 * k}) rotate(-3deg)`, opacity: Math.min(1, k * 1.5), whiteSpace: 'nowrap'}}>Huddle time</Display>
				<Stripe w={520} progress={easeIn(frame, T.walk + 8, 10)} />
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 5. huddle: tactics board
type Dot = {x: number; y: number};
const ATT_BASE: Dot[] = [{x: 40, y: 250}, {x: 120, y: 190}, {x: 230, y: 170}, {x: 340, y: 190}, {x: 420, y: 250}, {x: 230, y: 120}];
const ATT_LEFT: Dot[] = [{x: 35, y: 240}, {x: 95, y: 185}, {x: 165, y: 165}, {x: 120, y: 120}, {x: 420, y: 250}, {x: 225, y: 150}];
const ATT_RIGHT: Dot[] = [{x: 40, y: 250}, {x: 300, y: 165}, {x: 370, y: 185}, {x: 420, y: 240}, {x: 345, y: 120}, {x: 250, y: 150}];
const DEF_BASE: Dot[] = [{x: 70, y: 215}, {x: 150, y: 150}, {x: 230, y: 130}, {x: 310, y: 150}, {x: 390, y: 215}, {x: 230, y: 88}];
const lerpDots = (a: Dot[], b: Dot[], t: number) => a.map((p, i) => ({x: p.x + (b[i].x - p.x) * t, y: p.y + (b[i].y - p.y) * t}));

const Board: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.h0 || frame >= T.hdEnd) return null;
	const enter = pop(frame, T.h0, 12, 0.5);
	const out = interpolate(frame, [T.hdEnd - 5, T.hdEnd], [1, 0], clamp);
	// attackers: base -> left-heavy (h0) -> right-heavy (ha) -> base (hd)
	let att = ATT_BASE;
	if (frame >= T.h0) att = lerpDots(ATT_BASE, ATT_LEFT, easeIn(frame, T.beratSini - 6, 10));
	if (frame >= T.ha) att = lerpDots(ATT_LEFT, ATT_RIGHT, easeIn(frame, T.beratkan - 6, 12));
	if (frame >= T.hd) att = lerpDots(ATT_RIGHT, ATT_BASE, easeIn(frame, T.taktikal - 8, 12));
	// defenders: one steps out (hb), the wall is pulled forward (hc), back to base (hd)
	let def = DEF_BASE;
	const stepOut = frame >= T.hb && frame < T.hd ? easeIn(frame, T.keluar - 6, 10) : 0;
	const pull = frame >= T.hc && frame < T.hd ? easeIn(frame, T.tarik, 14) : 0;
	def = DEF_BASE.map((p, i) => ({x: p.x, y: p.y + (i === 3 ? 60 * stepOut : 0) + (i >= 1 && i <= 3 ? 55 * pull : 0)}));
	const front = frame >= T.hc && frame < T.hd ? pop(frame, T.depan - 4, 10, 0.5) : 0;
	const leftBehind = frame >= T.tinggal - 2 && frame < T.ha ? pop(frame, T.tinggal - 2, 8, 0.5) : 0;
	const label = frame >= T.hd ? (frame >= T.taktikal - 4 ? 'Taktikal biasa' : 'Kalau dia belakang') : frame >= T.hc ? (frame >= T.tarik - 3 ? 'Tarik wall keluar' : 'Main depan') : frame >= T.hb ? 'Biar dia keluar' : frame >= T.ha ? 'Berat sebelah sana' : frame >= T.tinggal - 2 ? 'Sana kena tinggal' : 'Berat sini';
	const labelKey = frame >= T.hd ? (frame >= T.taktikal - 4 ? 6 : 5) : frame >= T.hc ? (frame >= T.tarik - 3 ? 4 : 3) : frame >= T.hb ? 2 : frame >= T.ha ? 1 : frame >= T.tinggal - 2 ? 7 : 0;
	const labelFrom = [T.beratSini - 6, T.beratkan - 6, T.keluar - 6, T.depan - 4, T.tarik - 3, T.belakang - 4, T.taktikal - 4, T.tinggal - 2][labelKey];
	const lk = frame >= labelFrom ? pop(frame, labelFrom, 10, 0.5) : 0;
	return (
		<TopZone style={{flexDirection: 'row', justifyContent: 'flex-start', gap: 22, opacity: out}}>
			<div style={{transform: `scale(${enter})`, transformOrigin: 'left center', borderRadius: 22, background: 'rgba(10,22,51,0.88)', border: `5px solid ${Y}`, boxShadow: '0 14px 30px rgba(0,0,0,0.45)', padding: 10}}>
				<svg width={460} height={300} viewBox="0 0 460 300">
					{/* half court: goal, 6 m area, 9 m dashed line */}
					<rect x="0" y="0" width="460" height="300" rx="14" fill="#1C7A3E" />
					<path d="M60 0 C 60 120, 400 120, 400 0" fill="#E9B36A" stroke="#fff" strokeWidth="4" />
					<path d="M10 0 C 10 190, 450 190, 450 0" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="12 10" />
					<rect x="200" y="0" width="60" height="12" fill="#fff" />
					{def.map((p, i) => (
						<g key={`d${i}`}>
							<circle cx={p.x} cy={p.y} r="15" fill={C.navy} stroke="#fff" strokeWidth="4" />
							{i === 3 && stepOut > 0.05 ? <path d={`M${p.x} ${DEF_BASE[3].y + 18} L${p.x} ${p.y - 18}`} stroke={PINK} strokeWidth="4" strokeDasharray="6 6" /> : null}
						</g>
					))}
					{att.map((p, i) => (
						<g key={`a${i}`}>
							<circle cx={p.x} cy={p.y} r="17" fill={Y} stroke={C.navy} strokeWidth="4" />
							{i === 4 && leftBehind > 0 ? <circle cx={p.x} cy={p.y} r={17 + 14 * leftBehind} fill="none" stroke={C.red} strokeWidth="5" /> : null}
							{i === 5 && front > 0 ? <circle cx={p.x} cy={p.y} r={17 + 12 * front} fill="none" stroke={CYAN} strokeWidth="5" /> : null}
						</g>
					))}
					{pull > 0.05 ? <path d={`M140 ${180 + 40 * pull} L320 ${180 + 40 * pull}`} stroke={PINK} strokeWidth="6" strokeLinecap="round" markerEnd="" opacity={pull} /> : null}
				</svg>
			</div>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14, width: 370}}>
				<Pill bg={C.red} dot style={{fontSize: 26, transform: `scale(${enter})`}}>Huddle</Pill>
				<div style={{transform: `scale(${lk}) rotate(-2deg)`, transformOrigin: 'left center'}}>
					<Display size={labelKey === 4 || labelKey === 2 || labelKey === 7 ? 64 : 70} color={labelKey === 6 ? LIME : Y}>{label}</Display>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 6. chant: polaroid memory
const Chant: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.chant - 1 || frame >= T.chantEnd) return null;
	const drop = pop(frame, T.chant + 2, 11, 0.7);
	const dev = easeIn(frame, T.chant + 4, 26); // photo "develops"
	const v = interpolate(frame, [T.chantEnd - 6, T.chantEnd], [1, 0], clamp);
	const txt = frame >= T.chant + 22 ? pop(frame, T.chant + 22, 10, 0.5) : 0;
	return (
		<>
			<TopZone style={{flexDirection: 'row', gap: 26, opacity: v}}>
				<div style={{background: '#FBFAF5', padding: '14px 14px 52px', borderRadius: 6, boxShadow: '0 18px 36px rgba(0,0,0,0.5)', transform: `translateY(${(1 - drop) * -40}px) scale(${0.7 + 0.3 * drop}) rotate(${-8 + 3 * drop}deg)`, opacity: Math.min(1, drop * 2), position: 'relative', marginTop: 34}}>
					<Img src={staticFile('xshark/img/ring.jpg')} style={{width: 250, height: 250, display: 'block', filter: `brightness(${0.4 + 0.6 * dev}) saturate(${0.3 + 0.8 * dev}) sepia(${0.35 * (1 - dev) + 0.12})`}} />
					<div style={{position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 800, fontSize: 26, color: C.navy, fontStyle: 'italic'}}>Geng 2010–2023</div>
					<div style={{position: 'absolute', left: 110, top: -16, width: 90, height: 30, background: 'rgba(255,212,0,0.85)', transform: 'rotate(4deg)'}} />
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8, transform: `scale(${txt})`, transformOrigin: 'left center'}}>
					<Display size={88}>Geng lama,</Display>
					<Display size={88} color={Y}>Semangat</Display>
					<Display size={88} color={Y}>sama.</Display>
				</div>
			</TopZone>
		</>
	);
};

// ---------------------------------------------------------------- 7. bridge: not a serious game
const Circle: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.circle || frame >= T.circleEnd) return null;
	const v = window01(frame, T.circle, T.circleEnd, 5);
	const strike = easeIn(frame, T.circle + 14, 8);
	const k2 = frame >= T.circle + 24 ? pop(frame, T.circle + 24, 9, 0.6) : 0;
	return (
		<TopZone style={{opacity: v}}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
				<div style={{position: 'relative', transform: `scale(${pop(frame, T.circle, 11, 0.5)})`}}>
					<Pill bg={C.navySoft} style={{fontSize: 40}}>Game serius?</Pill>
					<div style={{position: 'absolute', left: 10, top: 34, height: 9, width: `${strike * 95}%`, background: C.red, borderRadius: 5, transform: 'rotate(-4deg)'}} />
				</div>
				<Display size={112} color={Y} style={{transform: `scale(${1.25 - 0.25 * k2}) rotate(-3deg)`, opacity: Math.min(1, k2 * 1.6), whiteSpace: 'nowrap'}}>Main fun-fun je</Display>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 8. 2-minute suspension timer
const Gantung: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.gantung - 10 || frame >= T.gantungEnd) return null;
	const enter = pop(frame, T.gantung - 10, 11, 0.5);
	const secs = frame < T.gantung2 ? 120 : Math.round(interpolate(frame, [T.gantung2, T.satuMinit + 2], [120, 60], clamp));
	const mm = Math.floor(secs / 60);
	const ss = String(secs % 60).padStart(2, '0');
	const out = interpolate(frame, [T.gantungEnd - 4, T.gantungEnd], [1, 0], clamp);
	const ring = secs / 120;
	return (
		<TopZone style={{flexDirection: 'row', gap: 24, opacity: out, paddingRight: 40}}>
			<div style={{transform: `scale(${enter})`, position: 'relative', width: 250, height: 250}}>
				<svg width={250} height={250} viewBox="0 0 100 100" style={{filter: 'drop-shadow(0 10px 16px rgba(0,0,0,0.45))'}}>
					<rect x="44" y="2" width="12" height="10" rx="2" fill={C.navy} />
					<circle cx="50" cy="56" r="40" fill="rgba(10,22,51,0.92)" stroke={Y} strokeWidth="5" />
					<circle cx="50" cy="56" r="33" fill="none" stroke={PINK} strokeWidth="6" strokeDasharray={`${207 * ring} 207`} transform="rotate(-90 50 56)" strokeLinecap="round" />
				</svg>
				<div style={{position: 'absolute', left: 0, top: 76, width: 250, textAlign: 'center', fontFamily: FONT_DISPLAY, fontSize: 70, color: C.white, fontVariantNumeric: 'tabular-nums'}}>{`${mm}:${ss}`}</div>
			</div>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12, transform: `scale(${enter})`, transformOrigin: 'left center'}}>
				<Pill bg={C.red} style={{fontSize: 28}}>Gantung</Pill>
				<Display size={80} color={Y} style={{whiteSpace: 'nowrap'}}>{frame < T.gantung2 ? '2 minit' : '1 minit lagi'}</Display>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 9. tip #2: don't jump early
const Jumper: React.FC<{color: string; lift: number; label: string; bad?: boolean; good?: boolean}> = ({color, lift, label, bad, good}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 150}}>
		<svg width={84} height={118} viewBox="0 0 100 140" style={{transform: `translateY(${-lift * 50}px)`, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.4))'}}>
			<circle cx="50" cy="20" r="16" fill={color} stroke={C.navy} strokeWidth="5" />
			<path d="M50 38 L50 88 M50 50 L22 30 M50 50 L78 30 M50 88 L30 128 M50 88 L70 128" stroke={color} strokeWidth="12" strokeLinecap="round" fill="none" />
		</svg>
		<div style={{height: 10, width: 90, borderRadius: 5, background: 'rgba(0,0,0,0.35)', transform: `scaleX(${1 - lift * 0.5})`}} />
		<Pill bg={bad ? C.red : good ? LIME : C.navySoft} color={good ? C.navy : C.white} style={{fontSize: 24, padding: '6px 14px'}}>{label}</Pill>
	</div>
);

const Bench: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.bench || frame >= T.benchEnd) return null;
	const enter = pop(frame, T.bench, 12, 0.5);
	const jump = (from: number) => (frame >= from ? Math.sin(Math.min(1, (frame - from) / 14) * Math.PI) : 0);
	const second = frame >= T.diaLompat2 - 6; // second round: he waits
	const diaLift = second ? jump(T.diaLompat2 - 4) : jump(T.diaLompat1 - 4);
	const kauLift = second ? 0 : frame >= T.awal + 4 && frame < T.diaLompat1 ? jump(T.awal + 4) : jump(T.kauLompat1 - 8);
	const out = interpolate(frame, [T.benchEnd - 4, T.benchEnd], [1, 0], clamp);
	return (
		<TopZone style={{flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 8, opacity: out, height: 300}}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, transform: `scale(${enter})`}}>
				<Display size={60} color={Y}>Tip coach #2</Display>
				<div style={{display: 'flex', alignItems: 'flex-end', gap: 6, marginTop: 6}}>
					<Jumper color={PINK} lift={diaLift} label="Dia" />
					<Jumper color={Y} lift={kauLift} label="Kau" bad={!second && frame >= T.awal + 4} good={second} />
				</div>
			</div>
			<div style={{width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, paddingRight: 30}}>
				{!second ? <Stamp text="AWAL SANGAT!" color={C.red} frame={frame} from={T.awal + 2} size={50} rot={-6} /> : <Stamp text="STAY DULU" color="#14A44D" frame={frame} from={T.stay - 2} size={56} rot={-5} />}
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 10. clap / game on / build / goal
const Clap: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.clap || frame >= T.clapEnd) return null;
	const v = window01(frame, T.clap, T.clapEnd, 4);
	return (
		<TopZone style={{opacity: v}}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, transform: `scale(${pop(frame, T.clap, 10, 0.5)}) rotate(-2deg)`}}>
				<Pill bg={Y} color={C.navy} style={{fontSize: 34}}>Coach mode</Pill>
				<Display size={150}>Hype!</Display>
			</div>
		</TopZone>
	);
};

const GameOn: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.gameon || frame >= T.goalEnd + 20) return null;
	// big "Game on" card first, then a small LIVE bug that stays through the build-up
	const big = frame < T.gameonEnd;
	if (big) {
		const k = pop(frame, T.gameon + 2, 9, 0.6);
		const v = interpolate(frame, [T.gameonEnd - 5, T.gameonEnd], [1, 0], clamp);
		return (
			<TopZone style={{opacity: v}}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
					<Pill bg={C.red} dot style={{fontSize: 30}}>Live · Fun game</Pill>
					<Display size={150} color={Y} style={{transform: `scale(${1.3 - 0.3 * k})`, opacity: Math.min(1, k * 1.5), whiteSpace: 'nowrap'}}>Game on!</Display>
				</div>
			</TopZone>
		);
	}
	// build-up: ball runs toward the goal icon (lands with the real goal)
	if (frame >= T.goal) return null;
	const p = interpolate(frame, [T.build, T.goal], [0, 1], clamp);
	return (
		<div style={{position: 'absolute', left: 90, top: 280, width: 840}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14}}>
				<Pill bg={C.red} dot style={{fontSize: 24, padding: '6px 16px'}}>Live</Pill>
				<Pill bg={C.navySoft} style={{fontSize: 24, padding: '6px 16px'}}>X-Shark attack</Pill>
			</div>
			<div style={{position: 'relative', height: 70}}>
				<div style={{position: 'absolute', left: 0, top: 30, width: 760, height: 10, borderRadius: 5, background: 'rgba(10,22,51,0.6)'}} />
				<div style={{position: 'absolute', left: 0, top: 30, width: 760 * p, height: 10, borderRadius: 5, background: `linear-gradient(90deg, ${CYAN}, ${Y})`}} />
				<div style={{position: 'absolute', left: 760 * p - 30, top: 5}}>
					<Ball size={60} rotate={frame * 12} />
				</div>
				<svg width={80} height={70} viewBox="0 0 80 70" style={{position: 'absolute', left: 770, top: 0}}>
					<rect x="6" y="6" width="68" height="58" fill="rgba(255,255,255,0.15)" stroke="#fff" strokeWidth="6" />
					<path d="M6 22 H74 M6 38 H74 M26 6 V64 M54 6 V64" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
				</svg>
			</div>
		</div>
	);
};

const CONFETTI = Array.from({length: 46}, (_, i) => {
	const r = (n: number) => {
		const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
		return x - Math.floor(x);
	};
	return {vx: (r(1) - 0.5) * 34, vy: -12 - r(2) * 22, spin: (r(3) - 0.5) * 30, c: RAINBOW[i % 6], w: 14 + r(4) * 14, h: 8 + r(5) * 10};
});

const Goal: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.goal - 1 || frame >= T.goal + 76) return null;
	const k = pop(frame, T.goal, 8, 0.8);
	const gone = interpolate(frame, [T.goal + 64, T.goal + 76], [1, 0], clamp);
	const t = frame - T.goal;
	const plus = frame >= T.goal + 24 ? pop(frame, T.goal + 24, 10, 0.5) : 0;
	return (
		<>
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, overflow: 'hidden', clipPath: 'inset(255px 125px 1290px 65px)'}}>
				{CONFETTI.map((p, i) => (
					<div key={i} style={{position: 'absolute', left: 510 + p.vx * t, top: 440 + p.vy * t + 0.9 * t * t, width: p.w, height: p.h, background: p.c, transform: `rotate(${p.spin * t}deg)`, opacity: interpolate(t, [0, 40, 60], [1, 1, 0], clamp)}} />
				))}
			</div>
			<TopZone style={{opacity: gone, transform: `scale(${0.85 + 0.15 * gone})`}}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
					<Display size={220} color={Y} style={{transform: `scale(${1.3 - 0.3 * k}) rotate(-4deg)`, opacity: Math.min(1, k * 2)}}>GOL!!</Display>
					<div style={{transform: `scale(${plus})`}}>
						<Pill bg={Y} color={C.navy} style={{fontSize: 34}}>+1 X-Shark</Pill>
					</div>
				</div>
			</TopZone>
		</>
	);
};

// ---------------------------------------------------------------- 11. end card (HyperFrames render)
const Outro: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.outro) return null;
	return (
		<Sequence from={T.outro} durationInFrames={T.end - T.outro} name="hf:end" layout="none">
			<AbsoluteFill>
				<OffthreadVideo src={staticFile('xshark/hf/end.mov')} transparent muted />
			</AbsoluteFill>
		</Sequence>
	);
};

export const Graphics: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<Hook frame={frame} />
			<Title frame={frame} />
			<Duduk frame={frame} />
			<Walk frame={frame} />
			<Board frame={frame} />
			<Chant frame={frame} />
			<Circle frame={frame} />
			<Gantung frame={frame} />
			<Bench frame={frame} />
			<Clap frame={frame} />
			<GameOn frame={frame} />
			<Goal frame={frame} />
			<Outro frame={frame} />
		</AbsoluteFill>
	);
};

/** Full-frame looks (flashes, flashback tint): part of the picture grade, not graphics, so the face QA skips them. */
export const Fx: React.FC = () => {
	const frame = useCurrentFrame();
	// Each flash is 0 before its hit (a clamped interpolate would hold the peak before the range).
	const hit = (at: number, len: number, peak: number) => (frame < at ? 0 : interpolate(frame, [at, at + len], [peak, 0], clamp));
	const flash = Math.max(hit(T.title, 5, 0.85), hit(T.chant, 6, 0.9), hit(T.goal, 5, 0.75));
	const dim = interpolate(frame, [T.outro, T.outro + 12], [0, 0.25], clamp);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<FlashbackTint frame={frame} />
			<AbsoluteFill style={{background: '#000', opacity: dim}} />
			<AbsoluteFill style={{background: '#fff', opacity: flash}} />
		</AbsoluteFill>
	);
};
