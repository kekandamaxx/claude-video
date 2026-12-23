import {EDL, at} from './edl';

const start = (id: string) => EDL.seg(id).outFrom;
const end = (id: string) => EDL.segEnd(id);

/** Key moments in output frames. The Remotion side (SFX, shakes) and the HyperFrames
 *  overlay (hyperframes/debrief, via timing.js) both read these, so they cannot drift apart. */
export const T = {
	comeback: at('hook', 11.5), susah: at('hook', 12.84), hookEnd: end('hook'),
	ikut: start('ikut'), laju1: at('ikut', 5.52), laju2: at('ikut', 6.22), laju3: at('bila', 8.32), bilaEnd: end('bila'),
	limasatu: start('limasatu'), lima: at('limasatu', 9.76), satuSkor: at('limasatu', 9.98), limasatuEnd: end('limasatu'),
	sabar: at('sabar', 15.5), dahCakap: at('sabar', 15.94), sabarEnd: end('sabar'),
	tinggal: start('tinggal'), biji: at('tinggal', 18.78), tamak: at('tamak', 20.08), tamakEnd: end('tamak'),
	satuSeg: start('satu'), s1: at('satu', 21.54), s2: at('satu', 22.42), s3: at('satu', 22.98), satuEnd: end('satu'),
	gol: at('tahan', 24.02), tahan1: at('tahan', 24.52), sangkut: at('lagi', 26.36), pergi: at('lagi', 26.96), tahan2: at('lagi', 27.76), ambil: at('lagi', 28.02), lagiEnd: end('lagi'),
	confSeg: start('confident'), confident: at('confident', 5.04), comeOut: at('confident', 6.62), jangan: at('tunggu', 8.56), tungguEnd: end('tunggu'),
	training: start('training'), sess3: at('training', 11.66), sess24: at('training', 12.3), kalah: at('training', 14.28), trainingEnd: end('training'),
	best: at('best', 6.8), nothingEnd: end('nothing'),
	belum: start('belum'), final0: at('belum', 1.06), belumLagi: at('belum', 1.7), knockout: at('knockout', 4.04), jauh: at('jauh', 5.46), penat: at('penat', 19.32), besok: at('penat', 21.2),
	target: at('target', 2.54), finalNi: at('target', 3.68), jalan: at('jalan', 5.82), terlepas: at('final', 7.54), final1: at('final', 8.26), tahunNi: at('final', 8.62), final2: at('final', 9.52), roadEnd: end('final'),
	resetSeg: start('kenareset'), reset0: at('kenareset', 17.92), r1: at('reset', 19.72), r2: at('reset', 19.98), r3: at('reset', 20.24), r4: at('reset', 20.5), resetEnd: end('reset'),
	relax: start('relax'), makan: at('makan', 11.52), lapar: at('lapar', 15.2), laparEnd: end('lapar'),
	huddle: start('huddle'), shout: at('huddle', 47.46), hushFrom: at('huddle', 48.96), roar: at('huddle', 49.98), roar2: at('huddle', 50.4), huddleEnd: end('huddle'),
	outro: EDL.cutEnd, end: EDL.totalFrames,
};
