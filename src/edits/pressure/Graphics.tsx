import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {EDL} from './edl';
import {C, FONT_DISPLAY, FONT_UI} from '../../lib/theme';
import {clamp, easeIn, pop, shake, window01} from '../../lib/anim';
import {Check, Display, Pill, RotateIcon, TopZone} from '../../components/ui';

const {at, seg, segEnd} = EDL;
const start = (id: string) => seg(id).outFrom;

// ---------------------------------------------------------------- key moments (output frames)
export const T = {
	hook: 0,
	jangan: at('hook', 25.45),
	kalah: at('hook', 26.89),
	askar: at('hook', 27.59),
	vs: start('vs'),
	tech: start('tech'),
	techWord: at('tech', 20.85),
	korangAda: at('tech', 21.33),
	friendly: start('friendly'),
	friendlyWord: at('friendly', 4.36),
	korang: at('friendly', 5.7),
	satu: at('friendly', 6.36),
	point: at('friendly', 6.5),
	friendlyEnd: segEnd('friendly'),
	santai: start('santai'),
	santaiWord: at('santai', 9.26),
	technical: at('santai', 10.72),
	santaiEnd: segEnd('santai'),
	sama: start('sama'),
	buat: at('sama', 12.33),
	samaWord: at('sama', 13.11),
	dont: start('dont'),
	pressure: at('dont', 14.59),
	dontEnd: segEnd('dont'),
	warn: start('warn'),
	technical2: at('warn', 37.34),
	drop: at('warn', 38.46),
	janganAmal: at('warn', 39.86),
	amalkan: at('warn', 40.08),
	warnEnd: segEnd('warn'),
	dua: at('baca', 41.18),
	tiga: at('baca', 41.39),
	empat: at('baca', 41.53),
	baca: at('baca', 42.09),
	bacaEnd: segEnd('baca'),
	cari: start('cari'),
	cariWord: at('cari', 33.48),
	cariEnd: segEnd('cari'),
	defend: start('defend'),
	panjat1: at('defend', 55.75),
	pergi: at('defend', 56.55),
	tak: at('defend', 56.97),
	panjat2: at('defend', 57.27),
	janganD: at('defend', 57.79),
	defendEnd: segEnd('defend'),
	charge: start('charge'),
	chargeWord: at('charge', 62.36),
	chargeEnd: segEnd('charge'),
	iman: start('iman'),
	imanWord: at('iman', 67.76),
	keluar: at('iman', 68.46),
	imanEnd: segEnd('iman'),
	boleh: start('boleh'),
	bolehWord: at('boleh', 72.98),
	bolehEnd: segEnd('boleh'),
	tanam: start('tanam'),
	tanamWord: at('tanam', 47.58),
	maruah: start('maruah'),
	maruahWord: at('maruah', 49.42),
	adik: at('maruah', 49.64),
	jaga: at('maruah', 50.04),
	maruahEnd: segEnd('maruah'),
	ingat: start('ingat'),
	simplePressure: at('simple', 45.85),
	outro: EDL.cutEnd,
	end: EDL.totalFrames,
};

export const SHAKE_HITS = [T.jangan + 2, T.askar + 1, T.vs + 2, T.korangAda + 2, T.pressure + 1, T.chargeWord + 1, T.jaga + 1, T.simplePressure + 1];

// ---------------------------------------------------------------- icons
const Warning: React.FC<{size: number}> = ({size}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={{filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.45))'}}>
		<path d="M50 6 L96 90 H4 Z" fill={C.gold} stroke={C.navy} strokeWidth="6" strokeLinejoin="round" />
		<rect x="45" y="34" width="10" height="32" rx="4" fill={C.navy} />
		<circle cx="50" cy="77" r="6" fill={C.navy} />
	</svg>
);

const Cross: React.FC<{size: number}> = ({size}) => (
	<svg width={size} height={size} viewBox="0 0 100 100">
		<circle cx="50" cy="50" r="44" fill={C.red} />
		<path d="M32 32 L68 68 M68 32 L32 68" stroke={C.white} strokeWidth="11" strokeLinecap="round" />
	</svg>
);

/** Eye that opens with `open` 0..1 and looks around. */
const Eye: React.FC<{size: number; open: number; look: number}> = ({size, open, look}) => (
	<svg width={size} height={size * 0.62} viewBox="0 0 100 62" style={{filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.45))'}}>
		<path d="M4 31 Q50 -12 96 31 Q50 74 4 31 Z" fill={C.white} stroke={C.navy} strokeWidth="5" />
		<g style={{transform: `scaleY(${Math.max(0.05, open)})`, transformOrigin: '50px 31px'}}>
			<circle cx={50 + look * 14} cy="31" r="17" fill={C.gold} stroke={C.navy} strokeWidth="4" />
			<circle cx={50 + look * 14} cy="31" r="8" fill={C.navy} />
		</g>
		<path d="M4 31 Q50 -12 96 31" fill="none" stroke={C.navy} strokeWidth="5" strokeDasharray="140" strokeDashoffset={0} />
	</svg>
);

const Magnifier: React.FC<{size: number}> = ({size}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={{filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.45))'}}>
		<circle cx="42" cy="42" r="28" fill="rgba(255,255,255,0.25)" stroke={C.navy} strokeWidth="16" />
		<circle cx="42" cy="42" r="28" fill="none" stroke={C.gold} strokeWidth="8" />
		<path d="M63 63 L90 90" stroke={C.navy} strokeWidth="18" strokeLinecap="round" />
		<path d="M63 63 L90 90" stroke={C.gold} strokeWidth="9" strokeLinecap="round" />
	</svg>
);

/** Shooter silhouette; `jump` 0..1 lifts it off the floor line. */
const Jumper: React.FC<{size: number; jump: number; color: string}> = ({size, jump, color}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
		<line x1="10" y1="96" x2="90" y2="96" stroke="rgba(255,255,255,0.6)" strokeWidth="4" strokeLinecap="round" />
		<g style={{transform: `translateY(${-jump * 26}px)`}} fill={color} stroke={C.navy} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
			<circle cx="50" cy="20" r="11" />
			<path d="M50 32 L50 62" strokeWidth="12" stroke={color} />
			<path d="M50 32 L50 62" fill="none" />
			<path d={`M50 40 L${70 + jump * 6} ${26 - jump * 14}`} fill="none" strokeWidth="9" stroke={color} />
			<circle cx={74 + jump * 6} cy={20 - jump * 14} r="8" fill={C.gold} />
			<path d="M50 40 L32 52" fill="none" strokeWidth="9" stroke={color} />
			<path d={`M50 62 L${40 - jump * 4} ${84 - jump * 8}`} fill="none" strokeWidth="10" stroke={color} />
			<path d={`M50 62 L${62 + jump * 4} ${84 - jump * 4}`} fill="none" strokeWidth="10" stroke={color} />
		</g>
	</svg>
);

const Shield: React.FC<{size: number; glow: number}> = ({size, glow}) => (
	<svg width={size} height={size * 1.15} viewBox="0 0 100 115" style={{filter: `drop-shadow(0 0 ${18 * glow}px rgba(255,199,44,${0.8 * glow})) drop-shadow(0 8px 12px rgba(0,0,0,0.5))`}}>
		<defs>
			<linearGradient id="sh" x1="0" x2="0" y1="0" y2="1">
				<stop offset="0" stopColor="#FFE38A" />
				<stop offset="0.55" stopColor={C.gold} />
				<stop offset="1" stopColor="#C98A00" />
			</linearGradient>
		</defs>
		<path d="M50 4 L92 18 V54 C92 82 72 100 50 110 C28 100 8 82 8 54 V18 Z" fill="url(#sh)" stroke={C.navy} strokeWidth="6" strokeLinejoin="round" />
		<path d="M50 16 L80 26 V54 C80 74 66 88 50 96 C34 88 20 74 20 54 V26 Z" fill={C.red} stroke={C.navy} strokeWidth="4" strokeLinejoin="round" />
		{/* two linked hands: adik-beradik */}
		<path d="M30 58 Q40 44 50 56 Q60 44 70 58" fill="none" stroke={C.white} strokeWidth="8" strokeLinecap="round" />
		<circle cx="50" cy="56" r="7" fill={C.white} />
	</svg>
);

const Pulse: React.FC<{w: number; progress: number}> = ({w, progress}) => (
	<svg width={w} height={70} viewBox="0 0 400 70">
		<path d="M0 35 H120 L140 10 L160 60 L180 20 L196 48 L210 35 H400" fill="none" stroke={C.navy} strokeWidth="13" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="520" strokeDashoffset={520 * (1 - progress)} />
		<path d="M0 35 H120 L140 10 L160 60 L180 20 L196 48 L210 35 H400" fill="none" stroke={C.green} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="520" strokeDashoffset={520 * (1 - progress)} />
	</svg>
);

const Stamp: React.FC<{frame: number; at: number; children: React.ReactNode; color?: string; bg?: string; size?: number}> = ({frame, at: t, children, color = C.red, bg = 'rgba(255,255,255,0.95)', size = 104}) => {
	const k = frame >= t ? pop(frame, t, 8, 0.8) : 0;
	return (
		<div style={{padding: '4px 30px', border: `9px solid ${color}`, borderRadius: 18, background: bg, color, fontFamily: FONT_DISPLAY, fontSize: size, letterSpacing: 3, transform: `rotate(-5deg) scale(${2 - k})`, opacity: Math.min(1, k * 1.5), boxShadow: '0 14px 30px rgba(0,0,0,0.45)', whiteSpace: 'nowrap', lineHeight: 1.05}}>
			{children}
		</div>
	);
};

// ---------------------------------------------------------------- HyperFrames overlays (transparent VP9 WebM, see hyperframes/pressure/)
const HfOverlay: React.FC<{src: string; from: number; frames: number}> = ({src, from, frames}) => (
	<Sequence from={from} durationInFrames={frames} name={`hyperframes:${src}`}>
		<OffthreadVideo src={staticFile(src)} transparent muted style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
	</Sequence>
);

// ---------------------------------------------------------------- friendly match: 1-point scoreboard
const Friendly: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.friendly || frame >= T.friendlyEnd) return null;
	const v = window01(frame, T.friendly, T.friendlyEnd, 4);
	const board = pop(frame, T.friendlyWord - 4, 12, 0.6);
	const one = frame >= T.satu - 2 ? pop(frame, T.satu - 2, 8, 0.7) : 0;
	const tag = frame >= T.point + 2 ? pop(frame, T.point + 2, 11, 0.5) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: v}}>
				<Pill dot style={{transform: `scale(${pop(frame, T.friendly + 1, 12)})`}}>Hari tu · Friendly match</Pill>
				<div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '14px 22px', borderRadius: 22, background: C.navySoft, border: `5px solid ${C.navy}`, boxShadow: '0 12px 30px rgba(0,0,0,0.45)', transform: `scale(${board})`}}>
					<div style={{fontFamily: FONT_DISPLAY, fontSize: 58, color: C.white, padding: '4px 18px', borderRadius: 12, background: C.red}}>UMPSA</div>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 190}}>
						<div style={{fontFamily: FONT_UI, fontWeight: 900, fontSize: 22, letterSpacing: 4, color: 'rgba(255,255,255,0.7)'}}>BEZA</div>
						<div style={{fontFamily: FONT_DISPLAY, fontSize: 120, lineHeight: 1, color: C.gold, textShadow: `0 0 22px rgba(255,199,44,${0.7 * one})`, transform: `scale(${0.4 + 0.6 * one}) rotate(${(1 - one) * -40}deg)`, opacity: one > 0.02 ? 1 : 0.15}}>1</div>
					</div>
					<div style={{fontFamily: FONT_DISPLAY, fontSize: 58, color: C.white, padding: '4px 18px', borderRadius: 12, background: 'repeating-linear-gradient(-45deg, #7D8F3A 0 16px, #66762C 16px 32px)'}}>ASKAR</div>
				</div>
				<Pill bg={C.gold} color={C.navy} style={{fontSize: 34, transform: `scale(${tag})`}}>Kena satu point je</Pill>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- masa tu main santai -> technical
const Santai: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.santai || frame >= T.santaiEnd) return null;
	const v = window01(frame, T.santai, T.santaiEnd, 4);
	const s = frame >= T.santaiWord - 3 ? pop(frame, T.santaiWord - 3, 12, 0.6) : 0;
	const t = frame >= T.technical - 2 ? pop(frame, T.technical - 2, 10, 0.5) : 0;
	const wave = (x: number) => 26 + Math.sin(x / 34 + frame / 6) * 14;
	const pts = Array.from({length: 41}, (_, i) => `${i * 15},${wave(i * 15)}`).join(' ');
	return (
		<TopZone>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: v}}>
				<Pill style={{transform: `scale(${pop(frame, T.santai + 1, 12)})`}}>Masa tu</Pill>
				<Display size={128} color={C.white} style={{transform: `scale(${s}) rotate(${-2 + Math.sin(frame / 9) * 1.5}deg)`, whiteSpace: 'nowrap'}}>
					Main <span style={{color: C.gold}}>santai</span>
				</Display>
				<svg width={600} height={52} viewBox="0 0 600 52" style={{opacity: s}}>
					<polyline points={pts} fill="none" stroke={C.navy} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
					<polyline points={pts} fill="none" stroke={C.gold} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
				<div style={{display: 'flex', alignItems: 'center', gap: 12, transform: `scale(${t})`}}>
					<Check size={56} progress={easeIn(frame, T.technical + 2, 8)} />
					<Pill bg={C.gold} color={C.navy} style={{fontSize: 34}}>Main technical</Pill>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- buat benda yang sama
const Sama: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.sama || frame >= T.dont) return null;
	const v = window01(frame, T.sama, T.dont, 3);
	const k = frame >= T.buat - 3 ? pop(frame, T.buat - 3, 11, 0.6) : 0;
	const spin = interpolate(frame, [T.buat, T.dont], [0, 400], clamp);
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 26, opacity: v}}>
				<div style={{transform: `scale(${k})`, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.45))'}}>
					<RotateIcon size={170} rotate={spin} />
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6}}>
					<Pill style={{transform: `scale(${pop(frame, T.sama + 1, 12)})`}}>So</Pill>
					<Display size={94} style={{transform: `translateX(${(1 - k) * 300}px)`, opacity: k, whiteSpace: 'nowrap'}}>Buat benda</Display>
					<Display size={94} color={C.gold} style={{opacity: frame >= T.samaWord - 3 ? 1 : 0, transform: `scale(${frame >= T.samaWord - 3 ? pop(frame, T.samaWord - 3, 9, 0.6) : 0})`, whiteSpace: 'nowrap'}}>Yang sama</Display>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- DON'T PRESSURE YOURSELF stamp
const Dont: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.dont || frame >= T.dontEnd + 2) return null;
	const y = frame >= T.pressure + 6 ? pop(frame, T.pressure + 6, 11, 0.5) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: interpolate(frame, [T.dontEnd - 3, T.dontEnd + 2], [1, 0], clamp)}}>
				<Stamp frame={frame} at={T.dont + 1} color={C.gold} bg={C.navySoft} size={112}>Don&apos;t pressure</Stamp>
				<Pill bg={C.red} style={{fontSize: 36, transform: `scale(${y})`}}>Yourself</Pill>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- technical kau: drop macam ni -> jangan amalkan sangat
const Warn: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.warn || frame >= T.warnEnd) return null;
	const v = window01(frame, T.warn, T.warnEnd, 4);
	const head = pop(frame, T.warn + 2, 11, 0.6);
	const d = frame >= T.drop - 3 ? pop(frame, T.drop - 3, 10, 0.6) : 0;
	const dropY = frame >= T.drop ? interpolate(frame, [T.drop, T.drop + 10], [-40, 0], {...clamp, easing: (x) => 1 - (1 - x) ** 3}) : -40;
	const j = frame >= T.janganAmal - 2 ? pop(frame, T.janganAmal - 2, 9, 0.6) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 24, opacity: v}}>
				<div style={{transform: `scale(${j > 0 ? 1 + 0.15 * Math.sin((frame - T.janganAmal) * 0.9) * Math.exp(-(frame - T.janganAmal) / 12) : head})`}}>
					<Warning size={160} />
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10}}>
					<Pill bg={C.navySoft} style={{transform: `scale(${head})`}}>Technical kau</Pill>
					<div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: d > 0.02 ? 1 : 0, transform: `scale(${d})`}}>
						<Display size={96} style={{whiteSpace: 'nowrap'}}>Dia nak drop</Display>
						<svg width={60} height={84} viewBox="0 0 60 84" style={{transform: `translateY(${dropY}px)`}}>
							<path d="M30 4 V62 M10 44 L30 66 L50 44" fill="none" stroke={C.navy} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
							<path d="M30 4 V62 M10 44 L30 66 L50 44" fill="none" stroke={C.gold} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					</div>
					<Pill bg={C.red} style={{fontSize: 34, transform: `scale(${j})`}}>Jangan amalkan sangat</Pill>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 2, 3, 4 kali -> dia boleh baca
const Baca: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.warnEnd || frame >= T.bacaEnd) return null;
	const v = window01(frame, T.warnEnd, T.bacaEnd, 3);
	const n = frame >= T.empat - 1 ? 4 : frame >= T.tiga - 1 ? 3 : 2;
	const nt = n === 4 ? T.empat - 1 : n === 3 ? T.tiga - 1 : T.dua - 1;
	const k = pop(frame, nt, 8, 0.6);
	const open = frame >= T.baca - 3 ? pop(frame, T.baca - 3, 12, 0.5) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 34, opacity: v}}>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 4}}>
					<Display size={230} color={C.gold} style={{transform: `scale(${0.6 + 0.4 * k})`, width: 130, textAlign: 'center'}}>{n}</Display>
					<Display size={110}>×</Display>
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
					<Eye size={230} open={open} look={Math.sin((frame - T.baca) / 5) * (open > 0.5 ? 1 : 0)} />
					<Display size={80} style={{opacity: open, transform: `scale(${open})`, whiteSpace: 'nowrap'}}>Dia boleh baca</Display>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- cari dulu
const Cari: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.cari || frame >= T.cariEnd + 2) return null;
	const k = pop(frame, T.cari, 10, 0.6);
	const sweep = interpolate(frame, [T.cari, T.cariEnd], [-40, 40], clamp);
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 24, transform: `scale(${k})`, opacity: interpolate(frame, [T.cariEnd - 2, T.cariEnd + 2], [1, 0], clamp)}}>
				<div style={{transform: `translateX(${sweep}px) rotate(${sweep / 4}deg)`}}>
					<Magnifier size={150} />
				</div>
				<Display size={140} color={C.gold} style={{whiteSpace: 'nowrap'}}>Cari dulu</Display>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- defence: panjat baru pergi / tak panjat jangan
const Defend: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.defend || frame >= T.defendEnd) return null;
	const v = window01(frame, T.defend, T.defendEnd, 4);
	const row = (label: string, ok: boolean, t: number, tOk: number, jump: number) => {
		const k = frame >= t ? pop(frame, t, 12, 0.5) : 0;
		const r = frame >= tOk ? pop(frame, tOk, 9, 0.6) : 0;
		return (
			<div style={{display: 'flex', alignItems: 'center', gap: 14, height: 112, padding: '0 22px 0 10px', borderRadius: 18, background: C.navySoft, transform: `translateX(${(1 - k) * 900}px)`, opacity: k > 0.02 ? 1 : 0, boxShadow: '0 10px 26px rgba(0,0,0,0.35)', width: 800}}>
				<Jumper size={96} jump={jump} color={ok ? C.gold : 'rgba(255,255,255,0.75)'} />
				<span style={{flex: 1, fontFamily: FONT_UI, fontWeight: 900, fontSize: 42, color: C.white, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>{label}</span>
				<div style={{display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${r})`}}>
					<span style={{fontFamily: FONT_DISPLAY, fontSize: 50, color: ok ? C.green : C.red, whiteSpace: 'nowrap'}}>{ok ? 'PERGI' : 'JANGAN'}</span>
					{ok ? <Check size={56} progress={easeIn(frame, tOk + 2, 8)} /> : <Cross size={56} />}
				</div>
			</div>
		);
	};
	const j1 = frame >= T.panjat1 ? Math.sin(Math.min(Math.PI, ((frame - T.panjat1) / 16) * Math.PI)) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: v}}>
				<Pill dot style={{transform: `scale(${pop(frame, T.defend + 1, 12)})`}}>Defence · tengok dia</Pill>
				{row('Dia panjat', true, T.defend + 3, T.pergi - 2, j1)}
				{row('Tak panjat', false, T.tak - 3, T.janganD - 2, 0)}
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- PANJAT = CHARGE
const Charge: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.charge || frame >= T.chargeEnd + 2) return null;
	const k = pop(frame, T.charge + 1, 10, 0.6);
	const c = frame >= T.chargeWord - 2 ? pop(frame, T.chargeWord - 2, 8, 0.8) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: interpolate(frame, [T.chargeEnd - 2, T.chargeEnd + 2], [1, 0], clamp)}}>
				<Display size={110} style={{transform: `scale(${k})`, whiteSpace: 'nowrap'}}>Panjat</Display>
				<svg width={120} height={80} viewBox="0 0 120 80" style={{transform: `translateX(${(1 - k) * -60}px)`, opacity: k}}>
					<path d="M6 40 H96 M70 14 L100 40 L70 66" fill="none" stroke={C.navy} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
					<path d="M6 40 H96 M70 14 L100 40 L70 66" fill="none" stroke={C.gold} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
				<div style={{transform: `scale(${2 - c}) rotate(-4deg)`, opacity: Math.min(1, c * 1.5)}}>
					<Display size={128} color={C.navy} style={{background: C.gold, padding: '0 18px', borderRadius: 14, textShadow: 'none', boxShadow: `0 8px 0 ${C.navy}, 0 14px 30px rgba(0,0,0,0.45)`, whiteSpace: 'nowrap'}}>Charge!</Display>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- Iman selalu nak keluar
const Iman: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.iman || frame >= T.imanEnd) return null;
	const v = window01(frame, T.iman, T.imanEnd, 4);
	const n = frame >= T.imanWord - 3 ? pop(frame, T.imanWord - 3, 10, 0.6) : 0;
	const o = frame >= T.keluar - 3 ? pop(frame, T.keluar - 3, 10, 0.6) : 0;
	const out = frame >= T.keluar ? interpolate(frame, [T.keluar, T.keluar + 12], [0, 70], {...clamp, easing: (x) => 1 - (1 - x) ** 3}) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: v}}>
				<Pill style={{transform: `scale(${pop(frame, T.iman + 2, 12)})`}}>Yang ni</Pill>
				<div style={{display: 'flex', alignItems: 'center', gap: 20, transform: `scale(${n})`}}>
					<div style={{fontFamily: FONT_DISPLAY, fontSize: 120, color: C.navy, background: C.gold, padding: '0 26px', borderRadius: 18, boxShadow: `0 8px 0 ${C.navy}, 0 14px 30px rgba(0,0,0,0.45)`, lineHeight: 1.05}}>IMAN</div>
				</div>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, transform: `scale(${o})`}}>
					<Pill bg={C.red} style={{fontSize: 34}}>Selalu nak keluar</Pill>
					<svg width={110} height={60} viewBox="0 0 110 60" style={{transform: `translateX(${out}px)`}}>
						<path d="M6 30 H86 M64 10 L90 30 L64 50" fill="none" stroke={C.navy} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
						<path d="M6 30 H86 M64 10 L90 30 L64 50" fill="none" stroke={C.white} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
					</svg>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- boleh main tak ni?
const Boleh: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.boleh || frame >= T.bolehEnd) return null;
	const v = window01(frame, T.boleh, T.bolehEnd, 3);
	const q = frame >= T.bolehWord - 3 ? pop(frame, T.bolehWord - 3, 9, 0.6) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: v}}>
				<Pulse w={520} progress={easeIn(frame, T.boleh, 22)} />
				<Display size={128} color={C.gold} style={{transform: `scale(${q}) rotate(-3deg)`, whiteSpace: 'nowrap'}}>Boleh main?</Display>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- MARUAH ADIK-BERADIK JAGA (climax)
const Maruah: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.maruah || frame >= T.maruahEnd + 3) return null;
	const s = pop(frame, T.maruah, 9, 0.8);
	const a = frame >= T.adik - 2 ? pop(frame, T.adik - 2, 11, 0.5) : 0;
	const j = frame >= T.jaga - 2 ? pop(frame, T.jaga - 2, 8, 0.8) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 26, opacity: interpolate(frame, [T.maruahEnd - 1, T.maruahEnd + 3], [1, 0], clamp)}}>
				<div style={{transform: `scale(${s})`}}>
					<Shield size={170} glow={j} />
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8}}>
					<Display size={128} color={C.gold} style={{transform: `scale(${s})`, transformOrigin: 'left center', whiteSpace: 'nowrap'}}>Maruah</Display>
					<Pill bg={C.red} style={{fontSize: 36, transform: `scale(${a})`}}>Adik-beradik</Pill>
					<div style={{transform: `scale(${2 - j}) rotate(-5deg)`, opacity: Math.min(1, j * 1.5), transformOrigin: 'left center'}}>
						<Display size={96} style={{whiteSpace: 'nowrap'}}>Jaga.</Display>
					</div>
				</div>
			</div>
		</TopZone>
	);
};

/** Climax grade: darker edges + warm pulse from "Aku nak kau tanam dia" through "jaga". */
const ClimaxGrade: React.FC<{frame: number}> = ({frame}) => {
	const o = interpolate(frame, [T.tanam, T.tanam + 8, T.maruahEnd - 4, T.maruahEnd + 4], [0, 1, 1, 0], clamp);
	if (o <= 0) return null;
	const beat = Math.exp(-(((frame - T.tanam) % 16) / 4)) * 0.25;
	return <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 55% at 50% 52%, rgba(0,0,0,0) 45%, rgba(40,0,6,${0.45 + beat}) 100%)`, opacity: o}} />;
};

export const Graphics: React.FC = () => {
	const frame = useCurrentFrame();
	const sh = shake(frame, SHAKE_HITS, 10, 7);
	return (
		<>
			<ClimaxGrade frame={frame} />
			{/* Hard mask at the TikTok/IG safe area (x 60-960, y 250-1440). */}
			<AbsoluteFill style={{clipPath: 'inset(250px 120px 480px 60px)'}}>
				<AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`}}>
					<HfOverlay src="pressure/hf/hook.webm" from={0} frames={T.friendly} />
					<Friendly frame={frame} />
					<Santai frame={frame} />
					<Sama frame={frame} />
					<Dont frame={frame} />
					<Warn frame={frame} />
					<Baca frame={frame} />
					<Cari frame={frame} />
					<Defend frame={frame} />
					<Charge frame={frame} />
					<Iman frame={frame} />
					<Boleh frame={frame} />
					<Maruah frame={frame} />
					<HfOverlay src="pressure/hf/endcard.webm" from={T.ingat} frames={T.end - T.ingat} />
				</AbsoluteFill>
			</AbsoluteFill>
		</>
	);
};
