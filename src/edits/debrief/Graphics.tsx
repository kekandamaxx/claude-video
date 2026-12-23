import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {shake} from '../../lib/anim';
import {T} from './moments';

export const SHAKE_HITS = [T.susah, T.satuSkor + 1, T.sabar, T.tamak + 11, T.tahan1, T.tahan2, T.comeOut, T.finalNi, T.final2, T.r4, T.shout, T.roar, T.roar2];

/** The motion graphics are a HyperFrames composition (hyperframes/debrief), rendered to a
 *  transparent WebM by scripts/debrief/overlay.sh from the same beats as this edit. */
export const Graphics: React.FC = () => {
	const sh = shake(useCurrentFrame(), SHAKE_HITS, 6, 6);
	return (
		<AbsoluteFill style={{clipPath: 'inset(250px 120px 480px 60px)'}}>
			<OffthreadVideo transparent muted src={staticFile('debrief/video/overlay.webm')} style={{width: 1080, height: 1920, transform: `translate(${sh.x}px, ${sh.y}px)`}} />
		</AbsoluteFill>
	);
};
