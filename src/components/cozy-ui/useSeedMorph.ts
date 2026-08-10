import * as React from 'react';
import { smoothstep } from 'wobble-svg';

const DEFAULT_DURATION_MS = 220;

export interface SeedMorph {
  /** Seed the ribbon is blending *from* — pass to `WobbleBorder`'s `seed`. */
  seed: number;
  /** Seed the ribbon is blending *toward*, or undefined when at rest. */
  seedTo: number | undefined;
  /** Current blend position, 0-1. */
  mix: number;
  /** Start a one-shot morph toward `next`. Interrupting an in-flight morph is safe. */
  morphTo: (next: number) => void;
}

/**
 * Drives a one-shot tween of `wobble-svg`'s `seed` -> `seedTo` blend, so a
 * hand-drawn border can *flow* into a new wobble instead of snapping to it.
 *
 * Deliberately not `wobble-svg`'s own `startWobbleSeedAnimation`: that runs a
 * continuous forever-loop through a seed cycle, whereas this is a discrete
 * A -> B morph fired per interaction (Button's hover), which then settles and
 * stops burning frames.
 *
 * Honors `prefers-reduced-motion` by committing instantly with no tween —
 * same guard `ProgressRing` uses for its wedge sweep.
 */
export function useSeedMorph(initialSeed: number, durationMs = DEFAULT_DURATION_MS): SeedMorph {
  const [state, setState] = React.useState<{ seed: number; seedTo: number | undefined; mix: number }>({
    seed: initialSeed,
    seedTo: undefined,
    mix: 0,
  });

  const frameRef = React.useRef(0);
  // Read inside the rAF callback, which would otherwise close over a stale
  // `state.seed` from the render that started the tween.
  const seedRef = React.useRef(initialSeed);
  seedRef.current = state.seed;

  const cancel = React.useCallback(() => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
  }, []);

  React.useEffect(() => cancel, [cancel]);

  const morphTo = React.useCallback(
    (next: number) => {
      // An interrupting morph restarts from wherever the previous one left
      // off, treating that blended shape as the new starting point — hence
      // committing `seedTo` into `seed` rather than tweening from the
      // original.
      cancel();

      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        setState({ seed: next, seedTo: undefined, mix: 0 });
        return;
      }

      const from = seedRef.current;
      const start = performance.now();
      setState({ seed: from, seedTo: next, mix: 0 });

      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs);
        if (t >= 1) {
          frameRef.current = 0;
          setState({ seed: next, seedTo: undefined, mix: 0 });
          return;
        }
        setState({ seed: from, seedTo: next, mix: smoothstep(t) });
        frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
    },
    [cancel, durationMs],
  );

  return { seed: state.seed, seedTo: state.seedTo, mix: state.mix, morphTo };
}
