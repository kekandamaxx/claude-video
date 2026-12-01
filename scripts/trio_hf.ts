// Renders the HyperFrames pieces of the trio edit (hyperframes/trio/*.html) as transparent
// VP9 WebM into public/trio/hf/, with word timings taken from the EDL so every move
// lands on the spoken word. Run: npm run hf:trio
import {execFileSync} from 'node:child_process';
import {copyFileSync, mkdirSync} from 'node:fs';
import {EDL} from '../src/edits/trio/edl';
import {HF} from '../src/edits/trio/hf';

const f2s = (f: number) => +(f / 30).toFixed(3);
const jobs: {file: string; out: string; vars: Record<string, number | string>}[] = [
	{file: 'clock.html', out: 'clock.webm', vars: {satu: f2s(HF.clock.satu), lima: f2s(HF.clock.lima), dur: f2s(HF.clock.len)}},
	{file: 'piston.html', out: 'piston.webm', vars: {piston: f2s(HF.piston.piston), beats: HF.piston.beats.map(f2s).join(','), tarik: f2s(HF.piston.tarik), dur: f2s(HF.piston.len)}},
	{file: 'endcard.html', out: 'endcard.webm', vars: {dur: f2s(HF.endcard.len)}},
];
// The render server only serves the project folder, so the fonts are copied in (git-ignored).
mkdirSync('hyperframes/trio/fonts', {recursive: true});
for (const f of ['anton/files/anton-latin-400-normal.woff2', 'montserrat/files/montserrat-latin-800-normal.woff2', 'montserrat/files/montserrat-latin-900-normal.woff2'])
	copyFileSync(`node_modules/@fontsource/${f}`, `hyperframes/trio/fonts/${f.split('/').pop()}`);
const only = process.argv[2];
for (const j of jobs) {
	if (only && !j.file.startsWith(only)) continue;
	console.log(j.file, JSON.stringify(j.vars));
	execFileSync('npx', ['hyperframes', 'render', 'hyperframes/trio', '-c', j.file, '--format', 'webm', '-q', 'delivery', '--quiet', '--variables', JSON.stringify(j.vars), '-o', `public/trio/hf/${j.out}`], {stdio: 'inherit'});
}
console.log('total frames', EDL.totalFrames);
