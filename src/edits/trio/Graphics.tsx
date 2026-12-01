import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {EDL, OFF} from './edl';
import {HF} from './hf';
import {C, FONT_DISPLAY, FONT_UI} from '../../lib/theme';
import {clamp, easeIn, pop, window01} from '../../lib/anim';
import {Check, Display, Pill} from '../../components/ui';

const {at, seg, segEnd} = EDL;
const a = (t: number) => t + OFF.c6011;
const b = (t: number) => t + OFF.c6013;
const c = (t: number) => t + OFF.c6017;
const d = (t: number) => t + OFF.c6015;
const start = (id: string) => seg(id).outFrom;

// ---------------------------------------------------------------- key moments (output frames)
export const T = {
	penalti: at('hook', c(5.64)),
	bukan: at('hook', c(6.52)),
	shooting: at('hook', c(7.0)),
	keeper: at('hook', c(7.2)),
	hookEnd: segEnd('hook'),
	gol: start('gol'),
	tick: start('gol') + 30,
	piston: start('piston'),
	pistonWord: HF.piston.from + HF.piston.piston,
	beats: HF.piston.beats.map((x) => HF.piston.from + x),
	tarik: HF.piston.from + HF.piston.tarik,
	tebukSeg: start('tebuk'),
	tebukWords: [24.36, 24.76, 25.16, 25.58].map((t) => at('tebuk', a(t))),
	tebukEnd: segEnd('tebuk'),
	tk: start('takKeluar'),
	tk1: at('takKeluar', a(32.14)),
	tebuk1: at('takKeluar', a(33.26)),
	tk2: at('takKeluar', a(33.74)),
	masuk2: at('takKeluar', a(34.54)),
	cara: at('takKeluar', a(35.3)),
	tkEnd: segEnd('takKeluar'),
	cari: start('cari'),
	cari1: at('cari', b(0.92)),
	cari2: at('cari', b(1.72)),
	cariEnd: segEnd('cari'),
	budak: start('budak'),
	budakWord: at('budak', c(9.54)),
	attacks: [11.36, 12.26, 12.5].map((t) => at('attack', c(t))),
	shootings: [12.8, 13.26, 13.44].map((t) => at('attack', c(t))),
	takGol: at('attack', c(13.54)),
	budakEnd: segEnd('attack'),
	bawah: start('bawah'),
	letak: at('bawah', c(19.86)),
	takde: at('bawah', c(20.72)),
	slow: at('bawah', c(21.92)),
	pergi: at('bawah', c(23.3)),
	bawahEnd: segEnd('bawah'),
	laju: start('laju'),
	lajuShoot: [24.58, 24.86, 25.06].map((t) => at('laju', c(t))),
	keeperLaju: at('laju', c(25.24)),
	lajuEnd: segEnd('laju'),
	gerak: start('gerak'),
	penalti2: at('gerak', c(27.88)),
	bergerak: at('gerak', c(29.3)),
	gerakEnd: segEnd('gerak'),
	jangan: start('jangan'),
	terlepas: at('jangan', c(30.98)),
	janganEnd: segEnd('jangan'),
	goal: start('goal'),
	scored: at('goal', d(8.72)),
	card: HF.endcard.from,
	outro: EDL.cutEnd,
	end: EDL.totalFrames,
};

export const SHAKE_HITS = [T.shooting + 4, T.masuk2, T.takGol + 6, T.terlepas, T.scored + 1];

// ---------------------------------------------------------------- zones
/** IMG_6017 (penalty talk): strip above the coach's cap, y 262-405. */
const Strip: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div style={{position: 'absolute', left: 70, top: 262, width: 880, height: 143, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, ...style}}>{children}</div>
);
/** IMG_6011 (piston huddle): band y 262-570, above every face. */
const Band: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div style={{position: 'absolute', left: 70, top: 262, width: 880, height: 308, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, ...style}}>{children}</div>
);
/** IMG_6013 (sideline): ceiling, y 262-720. */
const Ceiling: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div style={{position: 'absolute', left: 70, top: 262, width: 880, height: 458, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>{children}</div>
);

const k = (frame: number, t: number, damping = 10, mass = 0.5) => (frame >= t ? pop(frame, t, damping, mass) : 0);

const Block: React.FC<{children: React.ReactNode; bg: string; color: string; size: number; scale?: number; rotate?: number; style?: React.CSSProperties}> = ({children, bg, color, size, scale = 1, rotate = 0, style}) => (
	<div style={{padding: `${size * 0.06}px ${size * 0.22}px`, borderRadius: size * 0.16, background: bg, color, fontFamily: FONT_DISPLAY, fontSize: size, lineHeight: 1.02, textTransform: 'uppercase', letterSpacing: 1, transform: `scale(${scale}) rotate(${rotate}deg)`, boxShadow: '0 10px 26px rgba(0,0,0,0.45)', whiteSpace: 'nowrap', ...style}}>{children}</div>
);

const XMark: React.FC<{size: number; progress: number}> = ({size, progress}) => (
	<svg width={size} height={size} viewBox="0 0 100 100">
		<circle cx="50" cy="50" r="44" fill={C.red} />
		<path d="M32 32 L68 68 M68 32 L32 68" fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" strokeDasharray="52" strokeDashoffset={52 * (1 - progress)} />
	</svg>
);

// ---------------------------------------------------------------- 1. HOOK: penalti, bukan shooting
const Hook: React.FC<{frame: number}> = ({frame}) => {
	if (frame >= T.hookEnd) return null;
	const out = interpolate(frame, [T.hookEnd - 4, T.hookEnd], [1, 0], clamp);
	if (frame < T.keeper) {
		const strike = easeIn(frame, T.shooting + 2, 5);
		return (
			<Strip style={{opacity: out}}>
				{frame < T.bukan - 1 ? (
					<Pill dot bg={C.navySoft} style={{fontSize: 54, transform: `scale(${k(frame, T.penalti - 2, 9)})`}}>Penalti</Pill>
				) : (
					<div style={{display: 'flex', alignItems: 'center', gap: 18}}>
						<Display size={104} style={{transform: `scale(${k(frame, T.bukan - 2, 9)})`}}>Bukan</Display>
						<div style={{position: 'relative', transform: `scale(${frame >= T.shooting - 2 ? k(frame, T.shooting - 2, 8) : 0})`}}>
							<Display size={104} color={C.gold}>Shooting</Display>
							<div style={{position: 'absolute', left: -12, top: 46, width: `${(1 + 0.06) * 100 * strike}%`, height: 16, borderRadius: 8, background: C.red, transform: 'rotate(-6deg)', boxShadow: '0 4px 10px rgba(0,0,0,0.4)'}} />
						</div>
					</div>
				)}
			</Strip>
		);
	}
	return (
		<Strip style={{opacity: out}}>
			<Block bg={C.gold} color={C.navy} size={84} scale={k(frame, T.keeper - 2, 9)}>Keeper</Block>
			<Display size={96} style={{transform: `scale(${k(frame, T.keeper + 6, 9)})`}}>dia bagus</Display>
			<div style={{transform: `scale(${k(frame, T.keeper + 12, 9)})`}}>
				<Check size={84} progress={easeIn(frame, T.keeper + 14, 8)} />
			</div>
		</Strip>
	);
};

// ---------------------------------------------------------------- 2-3. HyperFrames pieces (clock, piston board, end card)
const HfClip: React.FC<{src: string; from: number; len: number}> = ({src, from, len}) => (
	<Sequence from={from} durationInFrames={len} name={`hf:${src}`} layout="none">
		<div style={{position: 'absolute', left: 70, top: 262, width: 880, height: 320}}>
			<OffthreadVideo src={staticFile(`trio/hf/${src}`)} transparent muted style={{width: 880, height: 320}} />
		</div>
	</Sequence>
);

// ---------------------------------------------------------------- 4. tebuk / release
const Tebuk: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.tebukSeg || frame >= T.tebukEnd) return null;
	const v = window01(frame, T.tebukSeg, T.tebukEnd, 3);
	const words = ['Tebuk', 'Release', 'Tebuk', 'Release'];
	let idx = -1;
	T.tebukWords.forEach((t, i) => {
		if (frame >= t - 2) idx = i;
	});
	return (
		<Band style={{opacity: v}}>
			<Pill bg={C.navySoft} style={{fontSize: 34, transform: `scale(${k(frame, T.tebukSeg + 6, 10)})`}}>Piston tu…</Pill>
			<div style={{display: 'flex', gap: 18, height: 150, alignItems: 'center'}}>
				{words.map((w, i) => {
					if (i > idx) return null;
					const isTebuk = i % 2 === 0;
					const active = i === idx;
					return (
						<Block key={i} bg={isTebuk ? C.red : C.gold} color={isTebuk ? C.white : C.navy} size={active ? 78 : 50} scale={k(frame, T.tebukWords[i] - 2, 8)} rotate={isTebuk ? -4 : 4} style={{opacity: active ? 1 : 0.55}}>
							{w}
						</Block>
					);
				})}
			</div>
		</Band>
	);
};

// ---------------------------------------------------------------- 5. arrow
const Arrow: React.FC<{dir: 'left' | 'right'; color: string; progress: number}> = ({dir, color, progress}) => (
	<svg width={130} height={70} viewBox="0 0 170 90" style={{transform: dir === 'left' ? 'scaleX(-1)' : undefined}}>
		<path d={`M10 45 L${10 + 120 * progress} 45`} stroke={color} strokeWidth="16" strokeLinecap="round" />
		{progress > 0.6 ? <path d="M118 15 L160 45 L118 75 Z" fill={color} /> : null}
	</svg>
);

// ---------------------------------------------------------------- 6. tak keluar? tebuk / masuk. itu cara dia
const Rule: React.FC<{frame: number; q: number; ans: number; label: string; bg: string; color: string}> = ({frame, q, ans, label, bg, color}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 16, height: 116}}>
		<div style={{transform: `scale(${k(frame, q - 2, 10)})`}}>
			<Pill bg={C.navySoft} style={{fontSize: 38, whiteSpace: 'nowrap'}}>Tak keluar?</Pill>
		</div>
		<div style={{transform: `scale(${k(frame, ans - 6, 12)})`}}>
			<Arrow dir="right" color={C.gold} progress={easeIn(frame, ans - 6, 6)} />
		</div>
		<Block bg={bg} color={color} size={76} scale={k(frame, ans - 2, 8)} rotate={-3}>{label}</Block>
	</div>
);

const TakKeluar: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.tk || frame >= T.tkEnd) return null;
	const out = interpolate(frame, [T.tkEnd - 4, T.tkEnd], [1, 0], clamp);
	if (frame >= T.cara - 2) {
		const s = k(frame, T.cara - 2, 8, 0.7);
		return (
			<Band style={{opacity: out}}>
				<div style={{padding: '6px 34px', border: `9px solid ${C.gold}`, borderRadius: 20, background: C.navySoft, transform: `rotate(-4deg) scale(${1.35 - 0.35 * s})`, opacity: Math.min(1, s * 1.6), boxShadow: '0 14px 30px rgba(0,0,0,0.45)'}}>
					<Display size={104} color={C.gold}>Itu cara dia</Display>
				</div>
			</Band>
		);
	}
	return (
		<Band style={{opacity: out, gap: 22}}>
			<Rule frame={frame} q={T.tk1} ans={T.tebuk1} label="Tebuk" bg={C.red} color={C.white} />
			{frame >= T.tk2 - 2 ? <Rule frame={frame} q={T.tk2} ans={T.masuk2} label="Masuk!" bg={C.green} color={C.navy} /> : <div style={{height: 116}} />}
		</Band>
	);
};

// ---------------------------------------------------------------- 7. sideline: cari satu
const Cari: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.cari || frame >= T.cariEnd) return null;
	const v = window01(frame, T.cari, T.cariEnd, 3);
	const pulse = frame >= T.cari2 - 2 ? 1 + 0.12 * (1 - pop(frame, T.cari2 - 2, 8, 0.5)) : 1;
	return (
		<Ceiling>
			<div style={{opacity: v, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
				<Pill dot bg={C.red} style={{fontSize: 34, transform: `scale(${k(frame, T.cari, 10)})`}}>Live · tepi gelanggang</Pill>
				<div style={{position: 'relative', width: 840, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<svg width={300} height={300} viewBox="0 0 100 100" style={{position: 'absolute', transform: `rotate(${frame * 2}deg) scale(${k(frame, T.cari1, 12)})`, opacity: 0.85}}>
						<circle cx="50" cy="50" r="44" fill="none" stroke={C.gold} strokeWidth="3" strokeDasharray="10 7" />
						<circle cx="50" cy="50" r="30" fill="none" stroke={C.white} strokeWidth="2" />
						<path d="M50 0 L50 16 M50 84 L50 100 M0 50 L16 50 M84 50 L100 50" stroke={C.gold} strokeWidth="4" />
					</svg>
					<Display size={146} color={C.gold} style={{transform: `scale(${k(frame, T.cari1 - 2, 8) * pulse}) rotate(-3deg)`}}>Cari satu!</Display>
				</div>
			</div>
		</Ceiling>
	);
};

// ---------------------------------------------------------------- 8. budak lelaki semalam: attack x3, shooting x3, 0 gol
const Counter: React.FC<{frame: number; label: string; hits: number[]; bg: string; color: string}> = ({frame, label, hits, bg, color}) => {
	const n = hits.filter((t) => frame >= t - 1).length;
	const last = hits[Math.max(0, n - 1)];
	return (
		<div style={{display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${k(frame, hits[0] - 2, 10)})`}}>
			<Block bg={bg} color={color} size={68}>{label}</Block>
			<Display size={92} style={{transform: `scale(${1 + 0.3 * (1 - pop(frame, last - 1, 8, 0.4))})`, minWidth: 90}}>×{n}</Display>
		</div>
	);
};

const Budak: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.budak || frame >= T.budakEnd) return null;
	const out = interpolate(frame, [T.budakEnd - 4, T.budakEnd], [1, 0], clamp);
	if (frame < T.attacks[0] - 3) {
		return (
			<Strip style={{opacity: out}}>
				<div style={{transform: `scale(${k(frame, T.budakWord - 3, 10)})`}}>
					<Pill bg={C.navySoft} style={{fontSize: 36, whiteSpace: 'nowrap'}}>Macam budak lelaki · semalam</Pill>
				</div>
			</Strip>
		);
	}
	if (frame < T.takGol - 1) {
		return (
			<Strip style={{opacity: out, gap: 28}}>
				<Counter frame={frame} label="Attack" hits={T.attacks} bg={C.gold} color={C.navy} />
				{frame >= T.shootings[0] - 2 ? <Counter frame={frame} label="Shooting" hits={T.shootings} bg={C.red} color={C.white} /> : null}
			</Strip>
		);
	}
	return (
		<Strip style={{opacity: out}}>
			<Display size={96} style={{transform: `scale(${k(frame, T.takGol - 1, 9)})`}}>Semua tak</Display>
			<Block bg={C.red} color={C.white} size={88} scale={k(frame, T.takGol + 5, 7, 0.6)} rotate={-4}>Gol</Block>
			<div style={{transform: `scale(${k(frame, T.takGol + 9, 9)})`}}>
				<XMark size={78} progress={easeIn(frame, T.takGol + 11, 6)} />
			</div>
		</Strip>
	);
};

// ---------------------------------------------------------------- 9. perasan + letak bawah, bola slow, tapi pergi
const Bawah: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.bawah || frame >= T.bawahEnd) return null;
	const out = interpolate(frame, [T.bawahEnd - 4, T.bawahEnd], [1, 0], clamp);
	if (frame < T.takde - 1) {
		const drop = interpolate((frame - T.letak) % 18, [0, 10, 18], [-26, 22, -26], clamp);
		return (
			<Strip style={{opacity: out}}>
				<Display size={116} color={C.gold} style={{transform: `scale(${k(frame, T.letak - 3, 9)})`}}>Letak bawah</Display>
				<svg width={90} height={120} viewBox="0 0 90 120" style={{transform: `translateY(${frame >= T.letak ? drop : 0}px) scale(${k(frame, T.letak + 2, 10)})`}}>
					<path d="M45 8 L45 82" stroke={C.white} strokeWidth="16" strokeLinecap="round" />
					<path d="M12 70 L45 112 L78 70 Z" fill={C.white} />
				</svg>
			</Strip>
		);
	}
	if (frame < T.slow - 1) {
		return (
			<Strip style={{opacity: out}}>
				<Display size={88} style={{transform: `scale(${k(frame, T.takde - 1, 9)})`}}>Takde shooting pun</Display>
			</Strip>
		);
	}
	return (
		<Strip style={{opacity: out, gap: 22}}>
			<Block bg={C.navySoft} color={C.white} size={64} scale={k(frame, T.slow - 2, 10)}>Bola slow je</Block>
			{frame >= T.pergi - 2 ? (
				<div style={{display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${k(frame, T.pergi - 2, 8)})`}}>
					<Block bg={C.green} color={C.navy} size={64} rotate={-3}>Tapi pergi</Block>
					<Check size={64} progress={easeIn(frame, T.pergi + 2, 7)} />
				</div>
			) : null}
		</Strip>
	);
};

// ---------------------------------------------------------------- 10. shooting x3 -> keeper laju nak move
const Laju: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.laju || frame >= T.lajuEnd) return null;
	const out = interpolate(frame, [T.lajuEnd - 4, T.lajuEnd], [1, 0], clamp);
	if (frame < T.keeperLaju - 2) {
		return (
			<Strip style={{opacity: out}}>
				<Counter frame={frame} label="Shooting" hits={T.lajuShoot} bg={C.red} color={C.white} />
			</Strip>
		);
	}
	const kk = k(frame, T.keeperLaju - 2, 9);
	const dash = (frame - T.keeperLaju) * 40;
	return (
		<Strip style={{opacity: out}}>
			<div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 52, transform: `translateX(${-(1 - kk) * 120}px)`, opacity: Math.min(1, kk * 1.5)}}>
				{[0, 1, 2].map((i) => (
					<div key={i} style={{position: 'absolute', left: (dash % 16) + i * 6, top: 30 + i * 32, width: 30 - i * 6, height: 10, borderRadius: 5, background: C.gold, opacity: 0.8 - i * 0.2}} />
				))}
				<Block bg={C.gold} color={C.navy} size={70} rotate={-3}>Keeper</Block>
				<Display size={78} style={{fontStyle: 'italic', transform: 'skewX(-10deg)'}}>laju nak move</Display>
			</div>
		</Strip>
	);
};

// ---------------------------------------------------------------- 11. penalti: bagi dia bergerak dulu
const Gerak: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.gerak || frame >= T.gerakEnd) return null;
	const out = interpolate(frame, [T.gerakEnd - 3, T.gerakEnd], [1, 0], clamp);
	if (frame < T.bergerak - 6) {
		return (
			<Strip style={{opacity: out}}>
				<Pill dot bg={C.navySoft} style={{fontSize: 40, transform: `scale(${k(frame, T.gerak + 2, 10)})`}}>Tapi bila</Pill>
				<Block bg={C.red} color={C.white} size={92} scale={k(frame, T.penalti2 - 2, 9)} rotate={-3}>Penalti</Block>
			</Strip>
		);
	}
	const fill = interpolate(frame, [T.bergerak, T.gerakEnd], [0, 1], clamp);
	return (
		<Strip style={{opacity: out, flexDirection: 'column', gap: 8}}>
			<Display size={90} style={{transform: `scale(${k(frame, T.bergerak - 6, 9)})`}}>
				Bagi dia <span style={{color: C.gold}}>gerak dulu</span>
			</Display>
			<div style={{width: 560, height: 18, borderRadius: 9, background: 'rgba(10,22,51,0.75)', border: `3px solid ${C.gold}`, overflow: 'hidden'}}>
				<div style={{width: `${fill * 100}%`, height: '100%', background: C.gold}} />
			</div>
		</Strip>
	);
};

// ---------------------------------------------------------------- 12. CLIMAX: jangan terlepas
const Jangan: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.jangan || frame >= T.janganEnd) return null;
	const s1 = k(frame, T.jangan + 1, 9);
	const s2 = k(frame, T.terlepas - 2, 8, 0.8);
	return (
		<Strip style={{gap: 14}}>
			<Display size={100} style={{transform: `scale(${s1})`}}>Jangan</Display>
			<div style={{padding: '0 26px', border: `9px solid ${C.red}`, borderRadius: 18, background: 'rgba(255,255,255,0.95)', color: C.red, fontFamily: FONT_DISPLAY, fontSize: 88, lineHeight: 1.1, transform: `rotate(-5deg) scale(${frame >= T.terlepas - 2 ? 1.25 - 0.25 * s2 : 0})`, opacity: Math.min(1, s2 * 1.5), boxShadow: '0 14px 30px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>TERLEPAS!</div>
		</Strip>
	);
};

/** Red flash + vignette pulse on the climax. */
const ClimaxFlash: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.terlepas) return null;
	const o = interpolate(frame, [T.terlepas, T.terlepas + 8], [0.35, 0], clamp);
	return o > 0 ? <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(255,45,61,0) 45%, rgba(255,45,61,${o}) 100%)`}} /> : null;
};


// ---------------------------------------------------------------- 13. PAYOFF: the goal (IMG_6015)
const RAYS = Array.from({length: 14}, (_, i) => i);
const BITS = Array.from({length: 26}, (_, i) => ({x: ((i * 157) % 820) - 410, v: 9 + ((i * 37) % 9), r: (i * 53) % 360, col: [C.gold, C.white, C.red, C.green][i % 4]}));

const Goal: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.goal || frame >= T.card + 4) return null;
	const live = window01(frame, T.goal, T.scored, 4);
	if (frame < T.scored - 1) {
		return (
			<Ceiling>
				<div style={{opacity: live, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `scale(${k(frame, T.goal + 2, 12)})`}}>
					<Pill dot bg={C.red} style={{fontSize: 34}}>Live</Pill>
				</div>
			</Ceiling>
		);
	}
	const g = k(frame, T.scored - 1, 7, 0.7);
	const fade = interpolate(frame, [T.card - 6, T.card + 4], [1, 0], clamp);
	const t = frame - T.scored;
	return (
		<Ceiling>
			<div style={{position: 'relative', width: 880, height: 458, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fade}}>
				<svg width={440} height={440} viewBox="-220 -220 440 440" style={{position: 'absolute', transform: `rotate(${t * 1.5}deg) scale(${Math.min(1, g)})`, opacity: 0.55}}>
					{RAYS.map((i) => (
						<path key={i} d="M0 0 L-24 -205 L24 -205 Z" fill={i % 2 ? C.gold : C.white} transform={`rotate(${(i * 360) / RAYS.length})`} />
					))}
				</svg>
				{BITS.map((p, i) => {
					const y = -200 + p.v * t * 1.4 + 0.25 * t * t;
					return t > 0 && y < 220 ? <div key={i} style={{position: 'absolute', left: 440 + p.x * Math.min(1, t / 8), top: 229 + y, width: 16, height: 26, background: p.col, transform: `rotate(${p.r + t * 12}deg)`, borderRadius: 3}} /> : null;
				})}
				<Display size={210} color={C.gold} style={{transform: `scale(${(1.45 - 0.45 * g) * (1 + 0.03 * Math.sin(t * 0.6))}) rotate(-4deg)`, opacity: Math.min(1, g * 2), textShadow: `0 12px 0 ${C.navy}, 0 0 60px rgba(255,199,44,0.8)`}}>GOL!!!</Display>
			</div>
		</Ceiling>
	);
};

/** White flash on the goal. */
const GoalFlash: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.scored) return null;
	const o = interpolate(frame, [T.scored, T.scored + 6], [0.6, 0], clamp);
	return o > 0 ? <AbsoluteFill style={{background: '#fff', opacity: o}} /> : null;
};

export const Graphics: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{fontFamily: FONT_UI}}>
			<ClimaxFlash frame={frame} />
			<Hook frame={frame} />
			<HfClip src="clock.webm" from={HF.clock.from} len={HF.clock.len} />
			<HfClip src="piston.webm" from={HF.piston.from} len={HF.piston.len} />
			<Tebuk frame={frame} />
			<TakKeluar frame={frame} />
			<Cari frame={frame} />
			<Budak frame={frame} />
			<Bawah frame={frame} />
			<Laju frame={frame} />
			<Gerak frame={frame} />
			<Jangan frame={frame} />
			<GoalFlash frame={frame} />
			<Goal frame={frame} />
			<HfClip src="endcard.webm" from={HF.endcard.from} len={HF.endcard.len} />
		</AbsoluteFill>
	);
};
