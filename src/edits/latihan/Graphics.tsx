import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {EDL} from './edl';
import {C, FONT_DISPLAY, FONT_UI} from '../../lib/theme';
import {clamp, easeIn, pop, shake, window01} from '../../lib/anim';
import {Display, Pill, TopZone} from '../../components/ui';

const {at, seg, segEnd} = EDL;
const start = (id: string) => seg(id).outFrom;

// ---------------------------------------------------------------- key moments (output frames)
export const T = {
	hookA: start('hookA'),
	jangan: at('hookA', 53.54),
	belakang: at('hookA', 53.9),
	hookB: start('hookB'),
	berdiri: at('hookB', 56.5),
	tarik: at('hookB', 57.44),
	hookEnd: segEnd('hookB'),
	intro: start('intro'),
	tengok: at('intro', 23.28),
	board: at('intro', 25.3),
	boardEnd: segEnd('luar'),
	flowgo: start('flowgo'),
	run: start('run'),
	runEnd: segEnd('run'),
	lagi: start('lagi'),
	lagi1: at('lagi', 81.98),
	lagi2: at('lagi', 82.08),
	lagi3: at('lagi', 82.3),
	lagiEnd: segEnd('lagi'),
	habis: start('habis'),
	bagiHabis: at('habis', 89.6),
	habisEnd: segEnd('habis'),
	sw: start('switch'),
	pastikan: at('switch', 97.96),
	pasang: start('pasang'),
	bola: at('pasang', 100.52),
	jump: at('pasang', 101.86),
	pasangEnd: segEnd('pasang'),
	saya: start('saya'),
	sayaReply: at('saya', 104.9),
	sayaEnd: segEnd('saya'),
	sw3: start('switch3'),
	sw3a: at('switch3', 109.34),
	sw3b: at('switch3', 109.66),
	sw3c: at('switch3', 110.32),
	sw3End: segEnd('switch3'),
	drill: start('drill'),
	drillEnd: segEnd('drill'),
	lari: start('lari'),
	lariWord: at('lari', 121.3),
	highway: start('highway'),
	buka: at('highway', 122.64),
	hwWord: at('highway', 122.82),
	tahan: at('highway', 123.22),
	highwayEnd: segEnd('highway'),
	silakan: start('silakan'),
	outro: EDL.cutEnd,
	end: EDL.totalFrames,
};

export const SHAKE_HITS = [T.jangan + 1, T.tarik + 1, T.bagiHabis + 1, T.jump + 1, T.hwWord + 1, T.tahan + 1, T.outro + 2];

// ---------------------------------------------------------------- shared bits
const Stamp: React.FC<{frame: number; at: number; color: string; size?: number; rot?: number; children: React.ReactNode}> = ({frame, at: t, color, size = 120, rot = -5, children}) => {
	const k = frame >= t ? pop(frame, t, 8, 0.8) : 0;
	return (
		<div style={{padding: '4px 30px', border: `9px solid ${color}`, borderRadius: 18, background: 'rgba(255,255,255,0.95)', color, fontFamily: FONT_DISPLAY, fontSize: size, letterSpacing: 3, lineHeight: 1.05, transform: `rotate(${rot}deg) scale(${2 - k})`, opacity: Math.min(1, k * 1.5), boxShadow: '0 14px 30px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>
			{children}
		</div>
	);
};

const Arrow: React.FC<{size: number; dir: 'left' | 'right' | 'up'; color?: string}> = ({size, dir, color = C.gold}) => {
	const r = dir === 'left' ? 180 : dir === 'up' ? -90 : 0;
	return (
		<svg width={size} height={size} viewBox="0 0 100 100" style={{transform: `rotate(${r}deg)`, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.45))'}}>
			<path d="M8 50 H70" stroke={color} strokeWidth="16" strokeLinecap="round" />
			<path d="M56 22 L92 50 L56 78 Z" fill={color} stroke={C.navy} strokeWidth="5" strokeLinejoin="round" />
		</svg>
	);
};

const SwapIcon: React.FC<{size: number; spin: number}> = ({size, spin}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={{transform: `rotate(${spin}deg)`, filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.45))'}}>
		<circle cx="50" cy="50" r="46" fill={C.navySoft} stroke={C.gold} strokeWidth="5" />
		<path d="M28 40 A24 24 0 0 1 70 34" fill="none" stroke={C.gold} strokeWidth="9" strokeLinecap="round" />
		<path d="M64 20 L78 36 L60 42 Z" fill={C.gold} />
		<path d="M72 60 A24 24 0 0 1 30 66" fill="none" stroke={C.white} strokeWidth="9" strokeLinecap="round" />
		<path d="M36 80 L22 64 L40 58 Z" fill={C.white} />
	</svg>
);

// ---------------------------------------------------------------- 1. HOOK: jangan belakang -> berdiri sini -> TARIK KELUAR
const Hook: React.FC<{frame: number}> = ({frame}) => {
	if (frame >= T.hookEnd) return null;
	const out = interpolate(frame, [T.hookEnd - 5, T.hookEnd], [1, 0], clamp);
	const b = frame >= T.berdiri - 2 ? pop(frame, T.berdiri - 2, 10, 0.6) : 0;
	const tk = frame >= T.tarik - 2 ? pop(frame, T.tarik - 2, 8, 0.6) : 0;
	const spread = interpolate(frame, [T.tarik - 2, T.tarik + 10], [0, 70], clamp);
	const phaseB = frame >= T.hookB;
	return (
		<TopZone>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: out}}>
				<Pill dot style={{opacity: interpolate(frame, [0, 6], [0, 1], clamp)}}>Latihan · UMPSA Handball</Pill>
				{!phaseB ? (
					<Stamp frame={frame} at={T.jangan} color={C.red} size={104}>JANGAN BELAKANG</Stamp>
				) : (
					<>
						<div style={{transform: `scale(${b})`}}>
							<Pill bg={C.gold} color={C.navy} style={{fontSize: 36}}>Berdiri sini</Pill>
						</div>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${tk})`, opacity: tk > 0.02 ? 1 : 0}}>
							<div style={{transform: `translateX(${-spread}px)`}}><Arrow size={110} dir="left" /></div>
							<Display size={130} color={C.white} style={{whiteSpace: 'nowrap'}}>TARIK <span style={{color: C.gold}}>KELUAR</span></Display>
							<div style={{transform: `translateX(${spread}px)`}}><Arrow size={110} dir="right" /></div>
						</div>
					</>
				)}
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 2. intro pill, then the HyperFrames tactics board
const Intro: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.intro || frame >= T.board + 4) return null;
	const v = window01(frame, T.intro, T.board + 4, 4);
	const k = frame >= T.tengok - 4 ? pop(frame, T.tengok - 4, 10, 0.6) : 0;
	return (
		<TopZone>
			<div style={{opacity: v, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
				<Pill bg={C.red} dot>Coach explain</Pill>
				<Display size={110} style={{transform: `scale(${k})`, whiteSpace: 'nowrap'}}>KORANG <span style={{color: C.gold}}>TENGOK</span></Display>
			</div>
		</TopZone>
	);
};

/** Rendered by HyperFrames (hyperframes/board/index.html) to a transparent WebM, timed from the EDL. */
const Board: React.FC = () => (
	<Sequence from={T.board} durationInFrames={T.boardEnd - T.board} name="hyperframes:board" layout="none">
		<div style={{position: 'absolute', left: 70, top: 260, width: 880, height: 350}}>
			<OffthreadVideo src={staticFile('latihan/board.webm')} transparent muted style={{width: 880, height: 350}} />
		</div>
	</Sequence>
);

// ---------------------------------------------------------------- 3. the drill runs: FLOW wordmark with speed lines
const Run: React.FC<{frame: number}> = ({frame}) => {
	// 2.7 s, then the drill plays clean.
	const end = T.run + 80;
	if (frame < T.run || frame >= end) return null;
	const v = window01(frame, T.run, end, 5);
	const x = interpolate(frame, [T.run, end], [-30, 30], clamp);
	return (
		<TopZone>
			<div style={{opacity: v, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
				<Pill bg={C.navySoft}>Drill · bola flow</Pill>
				<div style={{position: 'relative', transform: `translateX(${x}px)`}}>
					{[0, 1, 2].map((i) => (
						<div key={i} style={{position: 'absolute', left: -150 - i * 20, top: 48 + i * 34, width: 120 - i * 25, height: 10, borderRadius: 5, background: C.gold, opacity: 0.8 - i * 0.2, transform: `translateX(${((frame * 18 + i * 40) % 80) - 40}px)`}} />
					))}
					<Display size={190} color={C.gold} style={{fontStyle: 'italic', transform: 'skewX(-10deg)'}}>FLOW</Display>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 4. LAGI x3 counter
const Lagi: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.lagi || frame >= T.lagiEnd + 2) return null;
	const v = window01(frame, T.lagi, T.lagiEnd + 2, 3);
	const ts = [T.lagi1, T.lagi2, T.lagi3];
	return (
		<TopZone>
			<div style={{display: 'flex', gap: 18, opacity: v}}>
				{ts.map((t, i) => (
					<div key={i} style={{transform: `scale(${frame >= t - 1 ? pop(frame, t - 1, 8, 0.5) : 0}) rotate(${(i - 1) * 5}deg)`}}>
						<Display size={110} color={i === 2 ? C.gold : C.white}>LAGI</Display>
					</div>
				))}
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 5. BAGI HABIS
const Habis: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.habis || frame >= T.habisEnd) return null;
	const v = window01(frame, T.habis, T.habisEnd, 4);
	return (
		<TopZone>
			<div style={{opacity: v, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
				<Pill bg={C.navySoft} dot>Main sampai habis</Pill>
				<Stamp frame={frame} at={T.bagiHabis - 2} color={C.red} size={120}>BAGI HABIS!</Stamp>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 6. SWITCH -> pasang bola -> JUMP
const Switch: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.sw || frame >= T.pasangEnd) return null;
	const v = window01(frame, T.sw, T.pasangEnd, 4);
	const spin = interpolate(frame, [T.sw, T.pastikan, T.pastikan + 12], [0, 180, 360], clamp);
	const p = frame >= T.pastikan - 2 ? pop(frame, T.pastikan - 2, 10, 0.6) : 0;
	const inPasang = frame >= T.pasang;
	const bl = frame >= T.bola - 2 ? pop(frame, T.bola - 2, 10, 0.6) : 0;
	const j = frame >= T.jump - 2 ? pop(frame, T.jump - 2, 8, 0.6) : 0;
	const lift = interpolate(frame, [T.jump - 2, T.jump + 8], [0, -40], clamp);
	return (
		<TopZone>
			<div style={{opacity: v}}>
				{!inPasang ? (
					<div style={{display: 'flex', alignItems: 'center', gap: 26}}>
						<SwapIcon size={170} spin={spin} />
						<div style={{display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start'}}>
							<Display size={150} color={C.gold}>SWITCH</Display>
							<div style={{transform: `scale(${p})`}}><Pill bg={C.green} color={C.navy} style={{fontSize: 34}}>Pastikan switch</Pill></div>
						</div>
					</div>
				) : (
					<div style={{display: 'flex', alignItems: 'center', gap: 28}}>
						<div style={{display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', transform: `scale(${bl})`}}>
							<Pill bg={C.navySoft} style={{whiteSpace: 'nowrap', fontSize: 34}}>Pasang bola</Pill>
							<Display size={90}>PADA DIA</Display>
						</div>
						<div style={{opacity: j}}><Arrow size={90} dir="right" color={C.white} /></div>
						<div style={{display: 'flex', alignItems: 'center', gap: 6, transform: `translateY(${lift}px) scale(${j})`}}>
							<Arrow size={110} dir="up" />
							<Display size={140} color={C.gold}>JUMP</Display>
						</div>
					</div>
				)}
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 7. "Bila kau dah switch?" / "Saya switch" chat
const Bubble: React.FC<{who: string; text: string; side: 'l' | 'r'; k: number; color: string; ink: string}> = ({who, text, side, k, color, ink}) => (
	<div style={{alignSelf: side === 'l' ? 'flex-start' : 'flex-end', transform: `scale(${k}) translateY(${(1 - k) * 20}px)`, transformOrigin: side === 'l' ? '0% 100%' : '100% 100%', opacity: k > 0.02 ? 1 : 0}}>
		<div style={{fontFamily: FONT_UI, fontWeight: 900, fontSize: 24, letterSpacing: 3, color: C.white, opacity: 0.85, margin: '0 18px 4px', textAlign: side === 'l' ? 'left' : 'right', textShadow: '0 2px 6px rgba(0,0,0,0.6)'}}>{who}</div>
		<div style={{padding: '16px 28px', borderRadius: 30, borderBottomLeftRadius: side === 'l' ? 6 : 30, borderBottomRightRadius: side === 'r' ? 6 : 30, background: color, color: ink, fontFamily: FONT_UI, fontWeight: 900, fontSize: 46, boxShadow: '0 10px 24px rgba(0,0,0,0.4)', whiteSpace: 'nowrap'}}>{text}</div>
	</div>
);

const Saya: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.saya || frame >= T.sayaEnd + 3) return null;
	const v = window01(frame, T.saya, T.sayaEnd + 3, 3);
	return (
		<TopZone>
			<div style={{width: 700, display: 'flex', flexDirection: 'column', gap: 14, opacity: v}}>
				<Bubble who="COACH" text="Bila kau dah switch?" side="l" k={pop(frame, T.saya, 11, 0.5)} color={C.navySoft} ink={C.white} />
				<Bubble who="PEMAIN" text="Saya switch!" side="r" k={frame >= T.sayaReply - 2 ? pop(frame, T.sayaReply - 2, 11, 0.5) : 0} color={C.gold} ink={C.navy} />
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 8. SWITCH x3
const Switch3: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.sw3 || frame >= T.sw3End + 2) return null;
	const v = window01(frame, T.sw3, T.sw3End + 2, 3);
	const ts = [T.sw3a, T.sw3b, T.sw3c];
	const n = ts.filter((t) => frame >= t - 1).length;
	const spin = interpolate(frame, [T.sw3, T.sw3End], [0, 540], clamp);
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 24, opacity: v}}>
				<SwapIcon size={150} spin={spin} />
				<Display size={150} color={C.gold} style={{transform: `scale(${n ? 1 + 0.12 * (1 - pop(frame, ts[n - 1] - 1, 8, 0.5)) : 0.9})`}}>SWITCH</Display>
				<Display size={110} style={{opacity: n ? 1 : 0}}>×{Math.max(n, 1)}</Display>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 9. drill + lari sini
const Drill: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.drill || frame >= T.drillEnd) return null;
	const v = window01(frame, T.drill, T.drillEnd, 5);
	const prog = interpolate(frame, [T.drill, T.drillEnd], [0, 1], clamp);
	return (
		<TopZone>
			<div style={{opacity: v, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
				<Pill bg={C.red} dot>Live drill</Pill>
				<Display size={96}>SWITCH RUN</Display>
				<div style={{width: 560, height: 20, borderRadius: 10, background: 'rgba(255,255,255,0.25)', border: `4px solid ${C.navy}`, overflow: 'hidden'}}>
					<div style={{width: `${prog * 100}%`, height: '100%', background: `linear-gradient(90deg, ${C.gold}, ${C.green})`}} />
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 10. CLIMAX: lari sini -> BUKA HIGHWAY -> TAHAN
const Road: React.FC<{frame: number; w: number}> = ({frame, w}) => (
	<svg width={w} height={150} viewBox="0 0 600 150" style={{filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.45))'}}>
		<path d="M230 0 L370 0 L560 150 L40 150 Z" fill="#1B2440" stroke={C.gold} strokeWidth="6" strokeLinejoin="round" />
		{[0, 1, 2, 3].map((i) => {
			const y = ((frame * 6 + i * 40) % 160) - 10;
			const s = 0.4 + (y / 150) * 0.8;
			return <rect key={i} x={300 - 5 * s} y={y} width={10 * s} height={22 * s} rx={3} fill={C.white} />;
		})}
	</svg>
);

const Highway: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.lari || frame >= T.silakan + 6) return null;
	const v = window01(frame, T.lari, T.silakan + 6, 4);
	const l = frame >= T.lariWord - 2 ? pop(frame, T.lariWord - 2, 10, 0.6) : 0;
	const open = frame >= T.buka - 2 ? pop(frame, T.buka - 2, 9, 0.6) : 0;
	const hw = frame >= T.hwWord - 2 ? pop(frame, T.hwWord - 2, 7, 0.7) : 0;
	return (
		<TopZone>
			<div style={{opacity: v, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
				{frame < T.highway ? (
					<div style={{display: 'flex', alignItems: 'center', gap: 16, transform: `scale(${l})`}}>
						<Display size={120}>LARI SINI</Display>
						<Arrow size={110} dir="up" />
					</div>
				) : (
					<>
						<div style={{transform: `scaleX(${open})`}}><Road frame={frame} w={560} /></div>
						<div style={{position: 'relative', marginTop: -40, display: 'flex', alignItems: 'center', gap: 18}}>
							<Display size={118} style={{transform: `scale(${hw})`, whiteSpace: 'nowrap'}}>BUKA <span style={{color: C.gold}}>HIGHWAY</span></Display>
						</div>
						<div style={{position: 'absolute', right: 10, top: 40}}>
							<Stamp frame={frame} at={T.tahan - 1} color={C.red} size={80} rot={8}>TAHAN!</Stamp>
						</div>
					</>
				)}
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 11. Silakan -> end card
const Outro: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.silakan + 4) return null;
	const s = pop(frame, T.silakan + 4, 11, 0.6);
	const o = easeIn(frame, T.outro, 10);
	const t1 = frame >= T.outro ? pop(frame, T.outro, 9, 0.7) : 0;
	const t2 = frame >= T.outro + 8 ? pop(frame, T.outro + 8, 11, 0.6) : 0;
	const t3 = frame >= T.outro + 16 ? pop(frame, T.outro + 16, 11, 0.6) : 0;
	return (
		<TopZone>
			{frame < T.outro ? (
				<div style={{transform: `scale(${s})`}}>
					<Pill bg={C.green} color={C.navy} style={{fontSize: 40}}>Silakan ▶ main</Pill>
				</div>
			) : (
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: o}}>
					<div style={{transform: `scale(${t1})`}}><Pill bg={C.red} dot>UMPSA Handball · Latihan</Pill></div>
					<Display size={124} style={{transform: `scale(${t1})`, whiteSpace: 'nowrap'}}>DOUBLE <span style={{color: C.gold}}>PIVOT</span></Display>
					<div style={{display: 'flex', gap: 14}}>
						<div style={{transform: `scale(${t2})`}}><Pill bg={C.gold} color={C.navy} style={{fontSize: 32}}>Tarik keluar</Pill></div>
						<div style={{transform: `scale(${t3})`}}><Pill bg={C.green} color={C.navy} style={{fontSize: 32}}>Buka highway</Pill></div>
					</div>
				</div>
			)}
		</TopZone>
	);
};

export const Graphics: React.FC = () => {
	const frame = useCurrentFrame();
	const sh = shake(frame, SHAKE_HITS, 10, 7);
	// Hard mask at the TikTok/IG safe area (x 60-960, y 250-1440).
	return (
		<AbsoluteFill style={{clipPath: 'inset(250px 120px 480px 60px)'}}>
			<AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`}}>
				<Hook frame={frame} />
				<Intro frame={frame} />
				<Board />
				<Run frame={frame} />
				<Lagi frame={frame} />
				<Habis frame={frame} />
				<Switch frame={frame} />
				<Saya frame={frame} />
				<Switch3 frame={frame} />
				<Drill frame={frame} />
				<Highway frame={frame} />
				<Outro frame={frame} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
