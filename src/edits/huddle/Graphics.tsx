import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {EDL} from './edl';
import {C, FONT_DISPLAY, FONT_UI} from '../../lib/theme';
import {clamp, pop, shake, window01} from '../../lib/anim';
import {Ball, Check, Display, Pill, TopZone} from '../../components/ui';

const {at, seg, segEnd} = EDL;
const start = (id: string) => seg(id).outFrom;

// ---------------------------------------------------------------- key moments (output frames)
export const T = {
	hook: start('hook'),
	hookJangan: at('hook', 49.8),
	hookFancy: at('hook', 50.0),
	hookSangat: at('hook', 50.42),
	hookEnd: segEnd('hook'),
	dentum: start('dentum'),
	dentumWord: at('dentum', 0.68),
	takJadi: at('dentum', 1.34),
	placing: start('placing'),
	placingWord: at('placing', 3.08),
	letak1: at('placing', 3.52),
	letak2: at('placing', 4.32),
	bukan: at('placing', 5.66),
	fancyWord: at('placing', 6.02),
	placingEnd: segEnd('placing'),
	penalti: start('penalti'),
	letakJe: at('penalti', 7.68),
	pen1: at('penalti', 9.14),
	easy: at('penalti', 9.64),
	penaltiEnd: segEnd('penalti'),
	fly: start('fly'),
	flyWord: at('fly', 14.56),
	mainNi: at('fly', 14.98),
	flyEnd: segEnd('fly'),
	orang: start('orang'),
	takAda: at('orang', 17.34),
	ipan: start('ipan'),
	direct: at('ipan', 20.0),
	ipanEnd: segEnd('ipan'),
	board: start('tarik'),
	boardEnd: segEnd('cross'),
	tarikWord: at('tarik', 23.44),
	hantar: at('terus', 25.18),
	crossWord: at('cross', 27.92),
	cantik: at('cross', 28.26),
	nabi: start('nabi'),
	guna: at('nabi', 31.44),
	nabiEnd: segEnd('nabi'),
	kempa: start('kempa'),
	kempaWord: at('kempa', 34.94),
	kempaBoleh: at('kempa', 35.5),
	kempaEnd: segEnd('kempa'),
	timing: start('timing'),
	cuma: at('timing', 38.0),
	timingWord: at('timing', 39.06),
	timingEnd: segEnd('timing'),
	terbang: start('terbang'),
	ready: at('terbang', 41.86),
	terbangWord: at('terbang', 42.72),
	terbangEnd: segEnd('terbang'),
	tapi: start('tapi'),
	pergi: at('takpergi', 45.16),
	bolehJe: at('takpergi', 45.68),
	takpergiEnd: segEnd('takpergi'),
	fancy: start('fancy'),
	fancyJangan: at('fancy', 49.8),
	fancyFancy: at('fancy', 50.0),
	fancyEnd: segEnd('fancy'),
	keeper: start('keeper'),
	laju: at('keeper', 53.0),
	keeperEnd: segEnd('keeper'),
	outro: start('team'),
	end: EDL.totalFrames,
};

export const SHAKE_HITS = [T.hookFancy + 1, T.dentumWord + 2, T.letak1 + 1, T.letak2 + 1, T.easy + 1, T.flyWord + 1, T.cantik + 1, T.terbangWord + 1, T.pergi + 1, T.fancyFancy + 1, T.laju + 1];

// ---------------------------------------------------------------- shared bits
/** Red strike that draws left -> right through a word. */
const Strike: React.FC<{progress: number; width: number; top: number}> = ({progress, width, top}) => (
	<div style={{position: 'absolute', left: -10, top, width: width + 20, height: 20, background: C.red, border: `4px solid ${C.navy}`, borderRadius: 6, transform: `rotate(-7deg) scaleX(${progress})`, transformOrigin: '0% 50%'}} />
);

const Cross: React.FC<{size: number; s: number}> = ({size, s}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={{transform: `scale(${s}) rotate(${(1 - s) * 40}deg)`}}>
		<circle cx="50" cy="50" r="44" fill={C.red} stroke={C.navy} strokeWidth="6" />
		<path d="M32 32 L68 68 M68 32 L32 68" stroke={C.white} strokeWidth="12" strokeLinecap="round" />
	</svg>
);

/** "JANGAN FANCY" stamp used by the hook and its callback. */
/** `cold`: the first frame of the video, so the words are already on screen (thumbnail/first-frame hook). */
const FancyStamp: React.FC<{frame: number; from: number; jangan: number; fancy: number; to: number; label: string; cold?: boolean}> = ({frame, from, jangan, fancy, to, label, cold}) => {
	if (frame < from || frame >= to) return null;
	const v = cold ? interpolate(frame, [to - 4, to], [1, 0], clamp) : window01(frame, from, to, 4);
	const j = cold ? 1 : frame >= jangan - 2 ? pop(frame, jangan - 2, 9, 0.6) : 0;
	const f = cold ? (frame >= fancy - 1 ? 1 + 0.12 * Math.sin(Math.min(1, (frame - fancy + 1) / 6) * Math.PI) : 1) : frame >= fancy - 1 ? pop(frame, fancy - 1, 9, 0.6) : 0;
	const strike = interpolate(frame, [fancy + 5, fancy + 10], [0, 1], clamp);
	return (
		<TopZone>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: v}}>
				<Pill dot style={{transform: `scale(${cold ? 1 : pop(frame, from, 12)})`}}>{label}</Pill>
				<div style={{display: 'flex', alignItems: 'center', gap: 26}}>
					<Display size={150} style={{transform: `scale(${j})`, opacity: Math.min(1, j * 2)}}>Jangan</Display>
					<div style={{position: 'relative', transform: `scale(${2 - f})`, opacity: Math.min(1, f * 1.5)}}>
						<Display size={150} color={C.gold}>Fancy</Display>
						<Strike progress={strike} width={300} top={62} />
					</div>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 1. hook
const Hook: React.FC<{frame: number}> = ({frame}) => <FancyStamp frame={frame} from={T.hook} jangan={T.hookJangan} fancy={T.hookFancy} to={T.hookEnd} label="Post-game talk" cold />;

// ---------------------------------------------------------------- 2. BERDENTUM-DENTUM, TAK JADI
const Burst: React.FC<{size: number; s: number}> = ({size, s}) => {
	const pts = Array.from({length: 16}, (_, i) => {
		const a = (i / 16) * Math.PI * 2;
		const r = i % 2 ? 26 : 48;
		return `${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`;
	}).join(' ');
	return (
		<svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', transform: `scale(${s}) rotate(${s * 20}deg)`}}>
			<polygon points={pts} fill={C.red} stroke={C.navy} strokeWidth="3" />
		</svg>
	);
};

const Dentum: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.dentum || frame >= T.placing) return null;
	const v = window01(frame, T.dentum, T.placing, 4);
	const b = frame >= T.dentumWord - 1 ? pop(frame, T.dentumWord - 1, 7, 0.5) : 0;
	const b2 = frame >= T.dentumWord + 9 ? pop(frame, T.dentumWord + 9, 7, 0.5) : 0;
	const x = frame >= T.takJadi - 1 ? pop(frame, T.takJadi - 1, 9, 0.6) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 34, opacity: v}}>
				<div style={{position: 'relative', width: 230, height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<Burst size={230} s={Math.max(b * 0.85, b2)} />
					<div style={{transform: `scale(${0.7 + 0.3 * b}) rotate(${frame * 6}deg)`}}><Ball size={120} /></div>
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12}}>
					<Pill bg={C.navySoft} style={{transform: `scale(${pop(frame, T.dentum, 12)})`}}>Rembat kuat</Pill>
					<Display size={86} style={{transform: `scale(${0.6 + 0.4 * b})`, opacity: Math.min(1, b * 2), whiteSpace: 'nowrap'}}>Berdentum</Display>
					<div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: Math.min(1, x * 2)}}>
						<Cross size={70} s={x} />
						<Display size={70} color={C.red} style={{whiteSpace: 'nowrap'}}>Tak jadi</Display>
					</div>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 3. PLACING: letak atas, letak atas
const Goal: React.FC<{w: number; hits: [number, number]}> = ({w, hits}) => {
	const h = w * 0.62;
	const target = (cx: number, p: number) => (
		<g>
			<circle cx={cx} cy={26} r={16 + 10 * (1 - p)} fill="none" stroke={C.gold} strokeWidth="4" opacity={0.5 + 0.5 * p} />
			<circle cx={cx} cy={26} r={9 * p} fill={C.white} stroke={C.navy} strokeWidth="3" />
		</g>
	);
	return (
		<svg width={w} height={h} viewBox="0 0 200 124" style={{filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))'}}>
			<rect x="10" y="8" width="180" height="116" fill="rgba(10,22,51,0.55)" />
			{Array.from({length: 9}, (_, i) => <line key={`v${i}`} x1={10 + i * 22.5} y1="8" x2={10 + i * 22.5} y2="124" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />)}
			{Array.from({length: 5}, (_, i) => <line key={`h${i}`} x1="10" y1={8 + i * 29} x2="190" y2={8 + i * 29} stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />)}
			<path d="M10 124 V8 H190 V124" fill="none" stroke={C.white} strokeWidth="9" strokeDasharray="18 12" />
			<path d="M10 124 V8 H190 V124" fill="none" stroke={C.red} strokeWidth="9" strokeDasharray="12 18" strokeDashoffset="-18" />
			{target(38, hits[0])}
			{target(162, hits[1])}
		</svg>
	);
};

const Placing: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.placing || frame >= T.placingEnd) return null;
	const v = window01(frame, T.placing, T.placingEnd, 4);
	const p = pop(frame, T.placingWord - 2, 10, 0.6);
	const h1 = frame >= T.letak1 ? pop(frame, T.letak1, 8, 0.5) : 0;
	const h2 = frame >= T.letak2 ? pop(frame, T.letak2, 8, 0.5) : 0;
	const nb = frame >= T.bukan - 1 ? pop(frame, T.bukan - 1, 10, 0.6) : 0;
	const strike = interpolate(frame, [T.fancyWord + 2, T.fancyWord + 7], [0, 1], clamp);
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 30, opacity: v}}>
				<div style={{transform: `scale(${pop(frame, T.placing, 12)})`}}><Goal w={330} hits={[h1, h2]} /></div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10}}>
					<Display size={104} color={C.gold} style={{transform: `scale(${p})`, transformOrigin: '0% 50%'}}>Placing</Display>
					<Pill bg={C.navySoft} style={{fontSize: 30, opacity: frame >= T.letak1 - 2 ? 1 : 0, transform: `scale(${frame >= T.letak1 - 2 ? pop(frame, T.letak1 - 2, 12) : 0})`}}>Letak atas</Pill>
					<div style={{position: 'relative', opacity: Math.min(1, nb * 2), transform: `scale(${nb})`, transformOrigin: '0% 50%'}}>
						<Display size={62} style={{whiteSpace: 'nowrap'}}>Bukan fancy</Display>
						<div style={{position: 'absolute', left: 196, top: 18, width: 190, height: 14, background: C.red, borderRadius: 4, transform: `rotate(-6deg) scaleX(${strike})`, transformOrigin: '0% 50%'}} />
					</div>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 4. LETAK JE + penalti + EASY
const Penalti: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.penalti || frame >= T.penaltiEnd) return null;
	const v = window01(frame, T.penalti, T.penaltiEnd, 4);
	const l = pop(frame, T.letakJe - 2, 10, 0.6);
	const m = frame >= T.pen1 - 2 ? pop(frame, T.pen1 - 2, 10, 0.6) : 0;
	const e = frame >= T.easy - 1 ? pop(frame, T.easy - 1, 8, 0.8) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 34, opacity: v}}>
				<div style={{width: 210, height: 210, borderRadius: 105, border: `10px solid ${C.white}`, background: C.navySoft, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${m}) rotate(${(1 - m) * -90}deg)`, boxShadow: '0 10px 26px rgba(0,0,0,0.45)'}}>
					<Display size={96} color={C.gold}>7M</Display>
					<div style={{fontFamily: FONT_UI, fontWeight: 900, fontSize: 22, letterSpacing: 3, color: C.white}}>PENALTI</div>
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14}}>
					<Display size={118} style={{transform: `scale(${l})`, transformOrigin: '0% 50%', whiteSpace: 'nowrap'}}>Letak je</Display>
					<div style={{padding: '4px 26px', border: `8px solid ${C.green}`, borderRadius: 16, background: C.navySoft, color: C.green, fontFamily: FONT_DISPLAY, fontSize: 84, letterSpacing: 3, transform: `rotate(-5deg) scale(${frame >= T.easy - 1 ? 2 - e : 0})`, opacity: Math.min(1, e * 1.5), boxShadow: '0 12px 26px rgba(0,0,0,0.45)'}}>EASY</div>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 5. KALAU DAH FLY, MAIN NI
const Fly: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.fly || frame >= T.flyEnd) return null;
	const v = window01(frame, T.fly, T.flyEnd, 4);
	const f = frame >= T.flyWord - 2 ? pop(frame, T.flyWord - 2, 9, 0.6) : 0;
	const arc = interpolate(frame, [T.flyWord - 6, T.flyWord + 8], [0, 1], clamp);
	const bx = 30 + 300 * arc;
	const by = 160 - Math.sin(arc * Math.PI) * 130;
	return (
		<TopZone>
			<div style={{position: 'relative', width: 880, height: 350, opacity: v}}>
				<div style={{position: 'absolute', left: 40, top: 30, transform: `scale(${pop(frame, T.fly, 12)})`, transformOrigin: '0% 50%'}}>
					<Pill bg={C.navySoft}>So, main ni</Pill>
				</div>
				<svg width={380} height={220} viewBox="0 0 380 220" style={{position: 'absolute', left: 40, top: 100}}>
					<path d="M30 160 Q180 -100 330 160" fill="none" stroke={C.gold} strokeWidth="6" strokeDasharray="10 12" strokeLinecap="round" opacity={arc > 0 ? 0.9 : 0} pathLength={1} />
					<line x1="0" y1="186" x2="380" y2="186" stroke="rgba(255,255,255,0.35)" strokeWidth="4" />
				</svg>
				<div style={{position: 'absolute', left: 40 + bx - 40, top: 100 + by - 40, opacity: arc > 0 ? 1 : 0}}><Ball size={80} rotate={arc * 540} /></div>
				<div style={{position: 'absolute', left: 470, top: 80, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6}}>
					<Display size={170} color={C.gold} style={{transform: `scale(${f}) translateY(${(1 - f) * 60}px)`, opacity: Math.min(1, f * 2)}}>Fly</Display>
					<Pill bg={C.red} style={{fontSize: 30, transform: `scale(${frame >= T.mainNi - 2 ? pop(frame, T.mainNi - 2, 12) : 0})`}}>Main ni lah</Pill>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 6. MEREKA TAK ADA PUN  /  7. IPAN: HANTAR DIRECT
const Kosong: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.orang || frame >= T.ipanEnd) return null;
	const v = window01(frame, T.orang, T.ipanEnd, 4);
	const fade = interpolate(frame, [T.takAda, T.takAda + 10], [1, 0], clamp);
	const ip = frame >= T.ipan ? pop(frame, T.ipan, 10, 0.6) : 0;
	const d = interpolate(frame, [T.direct - 4, T.direct + 6], [0, 1], clamp);
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 30, opacity: v}}>
				<div style={{position: 'relative', width: 250, height: 250}}>
					<div style={{position: 'absolute', inset: 10, borderRadius: '50%', border: `8px dashed ${C.white}`, background: 'rgba(10,22,51,0.55)', transform: `rotate(${frame * 1.5}deg)`}} />
					{[[70, 80], [150, 90], [110, 150]].map(([x, y], i) => (
						<div key={i} style={{position: 'absolute', left: x, top: y, width: 40, height: 40, borderRadius: 20, background: C.red, border: `4px solid ${C.navy}`, opacity: fade, transform: `scale(${0.4 + 0.6 * fade})`}} />
					))}
					<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - fade}}>
						<Display size={110} color={C.gold}>0</Display>
					</div>
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12}}>
					<Display size={84} style={{transform: `scale(${pop(frame, T.orang, 10, 0.6)})`, transformOrigin: '0% 50%', whiteSpace: 'nowrap'}}>Tak ada orang</Display>
					<div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: Math.min(1, ip * 2), transform: `scale(${ip})`, transformOrigin: '0% 50%'}}>
						<Pill bg={C.gold} color={C.navy} style={{fontSize: 34}}>#Ipan</Pill>
						<div style={{position: 'relative', width: 250, height: 60}}>
							<div style={{position: 'absolute', left: 0, top: 24, height: 12, width: 210 * d, background: C.white, borderRadius: 6}} />
							<div style={{position: 'absolute', left: 190 * d, top: 6, width: 0, height: 0, borderTop: '24px solid transparent', borderBottom: '24px solid transparent', borderLeft: `40px solid ${C.white}`, opacity: d > 0 ? 1 : 0}} />
						</div>
					</div>
					<Display size={62} color={C.gold} style={{opacity: d, whiteSpace: 'nowrap'}}>Hantar direct</Display>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 8-10. tactic board (HyperFrames, transparent WebM)
const Board: React.FC = () => (
	<Sequence from={T.board} durationInFrames={T.boardEnd - T.board} name="hf:tactic" layout="none">
		<TopZone>
			<OffthreadVideo src={staticFile('huddle/hf/tactic.webm')} transparent muted style={{width: 880, height: 350}} />
		</TopZone>
	</Sequence>
);

// ---------------------------------------------------------------- 11. NABIL: untuk benda tu je
const Nabi: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.nabi || frame >= T.nabiEnd) return null;
	const v = window01(frame, T.nabi, T.nabiEnd, 4);
	const c = pop(frame, T.nabi, 10, 0.6);
	const g = frame >= T.guna - 2 ? pop(frame, T.guna - 2, 10, 0.6) : 0;
	const sheen = interpolate((frame - T.nabi) % 50, [0, 20], [-120, 320], clamp);
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 34, opacity: v}}>
				<div style={{position: 'relative', overflow: 'hidden', width: 230, height: 290, borderRadius: 22, background: `linear-gradient(160deg, ${C.red}, #9E0F1D)`, border: `7px solid ${C.gold}`, boxShadow: '0 14px 30px rgba(0,0,0,0.45)', transform: `perspective(800px) rotateY(${(1 - c) * 90}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
					<div style={{position: 'absolute', top: 0, bottom: 0, left: sheen, width: 60, background: 'rgba(255,255,255,0.25)', transform: 'skewX(-20deg)'}} />
					<div style={{fontFamily: FONT_UI, fontWeight: 900, fontSize: 20, letterSpacing: 4, color: C.gold}}>PLAYER</div>
					<Display size={84}>Nabil</Display>
					<Ball size={70} rotate={frame * 3} />
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14}}>
					<Pill bg={C.navySoft} style={{transform: `scale(${pop(frame, T.nabi + 4, 12)})`}}>Kita guna Nabil</Pill>
					<Display size={88} color={C.gold} style={{transform: `scale(${g})`, transformOrigin: '0% 50%', opacity: Math.min(1, g * 2), whiteSpace: 'nowrap'}}>Untuk benda</Display>
					<Display size={88} color={C.gold} style={{transform: `scale(${g})`, transformOrigin: '0% 50%', opacity: Math.min(1, g * 2), whiteSpace: 'nowrap'}}>tu je</Display>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 12. KEMPA pun boleh
const Kempa: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.kempa || frame >= T.kempaEnd) return null;
	const v = window01(frame, T.kempa, T.kempaEnd, 3);
	const k = frame >= T.kempaWord - 2 ? pop(frame, T.kempaWord - 2, 9, 0.6) : 0;
	const arc = interpolate(frame, [T.kempa, T.kempaWord + 6], [0, 1], clamp);
	const ok = frame >= T.kempaBoleh - 2 ? interpolate(frame, [T.kempaBoleh - 2, T.kempaBoleh + 6], [0, 1], clamp) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 30, opacity: v}}>
				<div style={{position: 'relative', width: 300, height: 260}}>
					<svg width={300} height={260} viewBox="0 0 300 260" style={{position: 'absolute'}}>
						<path d="M20 220 Q150 -60 270 120" fill="none" stroke={C.gold} strokeWidth="7" strokeDasharray="12 12" strokeLinecap="round" />
						<circle cx="270" cy="120" r="30" fill="none" stroke={C.white} strokeWidth="6" />
					</svg>
					<div style={{position: 'absolute', left: 20 + 250 * arc - 36, top: 220 - 280 * arc + 180 * arc * arc - 36}}><Ball size={72} rotate={arc * 400} /></div>
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12}}>
					<Display size={150} color={C.gold} style={{transform: `scale(${k}) rotate(${(1 - k) * -12}deg)`, opacity: Math.min(1, k * 2)}}>Kempa</Display>
					<div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: ok > 0 ? 1 : 0}}>
						<Check size={66} progress={ok} />
						<Display size={64}>Pun boleh</Display>
					</div>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 13. TIMING PASS
const Timing: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.timing || frame >= T.timingEnd) return null;
	const v = window01(frame, T.timing, T.timingEnd, 4);
	const sweep = interpolate(frame, [T.cuma, T.timingWord + 4], [0, 1], clamp);
	const t = frame >= T.timingWord - 2 ? pop(frame, T.timingWord - 2, 9, 0.6) : 0;
	const r = 92;
	const circ = 2 * Math.PI * r;
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 34, opacity: v}}>
				<div style={{position: 'relative', width: 230, height: 230, transform: `scale(${pop(frame, T.cuma - 3, 11)})`}}>
					<svg width={230} height={230} viewBox="0 0 230 230">
						<circle cx="115" cy="115" r={r} fill={C.navySoft} stroke="rgba(255,255,255,0.25)" strokeWidth="14" />
						<circle cx="115" cy="115" r={r} fill="none" stroke={t > 0 ? C.green : C.gold} strokeWidth="14" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - sweep)} transform="rotate(-90 115 115)" />
						<line x1="115" y1="115" x2={115 + Math.sin(sweep * Math.PI * 2) * 70} y2={115 - Math.cos(sweep * Math.PI * 2) * 70} stroke={C.white} strokeWidth="8" strokeLinecap="round" />
						<circle cx="115" cy="115" r="10" fill={C.white} />
					</svg>
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10}}>
					<Pill bg={C.navySoft} style={{transform: `scale(${pop(frame, T.timing, 12)})`}}>Tadi tu boleh buat</Pill>
					<Display size={70} style={{opacity: frame >= T.cuma - 2 ? 1 : 0, whiteSpace: 'nowrap'}}>Nabil hantar</Display>
					<Display size={112} color={C.gold} style={{transform: `scale(${t})`, transformOrigin: '0% 50%', opacity: Math.min(1, t * 2), whiteSpace: 'nowrap'}}>Timing</Display>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 14. READY + NAK TERBANG
const Terbang: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.terbang || frame >= T.terbangEnd) return null;
	const v = window01(frame, T.terbang, T.terbangEnd, 4);
	const r = frame >= T.ready - 2 ? pop(frame, T.ready - 2, 10, 0.6) : 0;
	const tb = frame >= T.terbangWord - 2 ? pop(frame, T.terbangWord - 2, 9, 0.6) : 0;
	const lift = frame >= T.terbangWord - 2 ? interpolate(frame, [T.terbangWord - 2, T.terbangEnd], [0, -30], clamp) : 0;
	return (
		<TopZone>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: v}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 16, transform: `scale(${pop(frame, T.terbang, 12)})`}}>
					<Pill bg={C.gold} color={C.navy} style={{fontSize: 34}}>#BP</Pill>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, opacity: r > 0 ? 1 : 0, transform: `scale(${r})`}}>
						<Check size={60} progress={r} />
						<Display size={64}>Ready</Display>
					</div>
				</div>
				<div style={{display: 'flex', alignItems: 'center', gap: 18, transform: `translateY(${lift}px)`}}>
					<svg width={120} height={120} viewBox="0 0 100 100" style={{transform: `scale(${tb}) rotate(${(1 - tb) * -30}deg)`}}>
						<path d="M50 88 L50 30 M50 12 L28 40 M50 12 L72 40" stroke={C.gold} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" fill="none" />
						<path d="M30 92 h40" stroke="rgba(255,255,255,0.6)" strokeWidth="6" strokeLinecap="round" />
					</svg>
					<Display size={128} color={C.gold} style={{transform: `scale(${tb})`, opacity: Math.min(1, tb * 2), whiteSpace: 'nowrap'}}>Nak terbang</Display>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 15-16. BOLA TAK PERGI -> BOLEH JE
const TakPergi: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.tapi || frame >= T.takpergiEnd) return null;
	const v = window01(frame, T.tapi, T.takpergiEnd, 4);
	const x = frame >= T.pergi - 2 ? pop(frame, T.pergi - 2, 9, 0.6) : 0;
	const b = frame >= T.bolehJe - 2 ? pop(frame, T.bolehJe - 2, 9, 0.6) : 0;
	const ballX = interpolate(frame, [T.tapi, T.pergi], [0, 120], clamp);
	return (
		<TopZone>
			<div style={{display: 'flex', alignItems: 'center', gap: 30, opacity: v}}>
				<div style={{position: 'relative', width: 250, height: 200}}>
					<div style={{position: 'absolute', left: 30 + ballX, top: 60, transform: `rotate(${ballX * 3}deg)`, opacity: 1 - 0.6 * x}}><Ball size={80} /></div>
					<div style={{position: 'absolute', left: 150, top: 50, opacity: Math.min(1, x * 2)}}><Cross size={100} s={x} /></div>
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12}}>
					<Display size={88} style={{transform: `scale(${pop(frame, T.tapi, 10, 0.6)})`, transformOrigin: '0% 50%', whiteSpace: 'nowrap'}}>Bola tak pergi</Display>
					<div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: b > 0 ? 1 : 0, transform: `scale(${b})`, transformOrigin: '0% 50%'}}>
						<Check size={76} progress={b} />
						<Display size={96} color={C.green}>Boleh je</Display>
					</div>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 17. callback: JANGAN FANCY SANGAT
const FancyAgain: React.FC<{frame: number}> = ({frame}) => <FancyStamp frame={frame} from={T.fancy} jangan={T.fancyJangan} fancy={T.fancyFancy} to={T.fancyEnd} label="Cuma ingat" />;

// ---------------------------------------------------------------- 18. BOLA KEEPER: BOLA LAJU
const Keeper: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.keeper || frame >= T.keeperEnd) return null;
	const v = window01(frame, T.keeper, T.keeperEnd, 4);
	const l = frame >= T.laju - 2 ? pop(frame, T.laju - 2, 8, 0.6) : 0;
	const run = interpolate(frame, [T.laju - 4, T.keeperEnd], [0, 1], clamp);
	return (
		<TopZone>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: v}}>
				<Pill bg={C.navySoft} style={{transform: `scale(${pop(frame, T.keeper, 12)})`}}>Bola keeper</Pill>
				<div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 22}}>
					<div style={{position: 'relative', width: 200, height: 120}}>
						{[0, 1, 2, 3].map((i) => (
							<div key={i} style={{position: 'absolute', left: 10 + i * 8 - 40 * run, top: 26 + i * 20, width: 120 - i * 18, height: 10, borderRadius: 5, background: i % 2 ? C.white : C.gold, opacity: l * (1 - i * 0.18)}} />
						))}
						<div style={{position: 'absolute', left: 110 + 20 * run, top: 10, transform: `rotate(${frame * 25}deg)`}}><Ball size={96} /></div>
					</div>
					<Display size={150} color={C.gold} style={{transform: `scale(${l}) skewX(${-10 * l}deg)`, opacity: Math.min(1, l * 2), whiteSpace: 'nowrap'}}>Bola laju</Display>
				</div>
			</div>
		</TopZone>
	);
};

// ---------------------------------------------------------------- 19. end card (HyperFrames, transparent WebM)
const EndCard: React.FC = () => (
	<Sequence from={T.outro} durationInFrames={T.end - T.outro} name="hf:endcard" layout="none">
		<TopZone>
			<OffthreadVideo src={staticFile('huddle/hf/endcard.webm')} transparent muted style={{width: 880, height: 350}} />
		</TopZone>
	</Sequence>
);

export const Graphics: React.FC = () => {
	const frame = useCurrentFrame();
	const sh = shake(frame, SHAKE_HITS, 10, 7);
	// Hard mask at the TikTok/IG safe area (x 60-960, y 250-1440).
	return (
		<AbsoluteFill style={{clipPath: 'inset(250px 120px 480px 60px)'}}>
			<AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`}}>
				<Hook frame={frame} />
				<Dentum frame={frame} />
				<Placing frame={frame} />
				<Penalti frame={frame} />
				<Fly frame={frame} />
				<Kosong frame={frame} />
				<Board />
				<Nabi frame={frame} />
				<Kempa frame={frame} />
				<Timing frame={frame} />
				<Terbang frame={frame} />
				<TakPergi frame={frame} />
				<FancyAgain frame={frame} />
				<Keeper frame={frame} />
				<EndCard />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
