import {EDL, at} from './edl';
const start = (id: string) => EDL.seg(id).outFrom;
const end = (id: string) => EDL.segEnd(id);

/** Key moments in output frames, read by the SFX, the tracked graphics and the HyperFrames overlay. */
export const T = {
	takde: at('hook', 6.38), noBase: at('hook', 6.68), takBoleh: at('hook', 6.92), turn: at('hook', 7.3), hookEnd: end('hook'),
	kilas: start('kilas'), spin: at('kilas', 9.0), kilasEnd: end('kilas'),
	base1: start('base1'), base: at('base1', 5.1), base2: start('base2'), rendah: at('base2', 6.06), base2End: end('base2'),
	pass: start('pass'), tangkap: at('pass', 17.5), passing: at('pass', 18.2), passEnd: end('pass'),
	pilih: start('pilih'), siniKan: at('pilih', 19.8), sana: at('pilih', 20.52), sini: at('pilih', 21.38), okey: at('pilih', 21.94), pilihEnd: end('pilih'),
	tata: start('tata'), ta1: at('tata', 0.5), ta2: at('tata', 0.74), masuk1: at('tata', 0.96), sini1: at('tata', 1.28), tataEnd: end('tata'),
	kalau: start('kalau'), ta3: at('kalau', 3.04), ta4: at('kalau', 3.2), masuk2: at('kalau', 3.42), sini2: at('kalau', 3.66), kalauEnd: end('kalau'),
	fake: start('fake'), slow: start('slow'), dBase: at('slow', 9.86), dTurn: at('slow', 10.2), shootSeg: start('shoot'), release: at('shoot', 11.44), net: start('gol'), golEnd: end('gol'),
	tamat: start('tamat'), outro: EDL.cutEnd, end: EDL.totalFrames,
};
