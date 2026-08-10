import * as React from 'react';
import { roundedRectBoundary, generateWobbleRibbon, type BoundarySample } from 'wobble-svg';
import { STROKE_COLOR, STROKE_WIDTH, STROKE_FREQUENCY, STROKE_WIGGLE, STROKE_WIDTH_VARIANCE } from './strokeDefaults';

export interface WobbleBorderProps {
  width: number;
  height: number;
  radius: number;
  strokeWidth?: number;
  color?: string;
  seed: number;
  /**
   * Second seed to blend toward, paired with `mix`. Lets a border morph
   * smoothly between two wobble patterns instead of snapping to a new one —
   * see `useSeedMorph`. Omit for a static border.
   */
  seedTo?: number;
  /** Blend position between `seed` and `seedTo`, 0-1. Ignored unless `seedTo` is set. */
  mix?: number;
  frequency?: number;
  wiggle?: number;
  smoothen?: number;
  widthVariance?: number;
  className?: string;
}

/**
 * A generated, variable-width hand-drawn border overlay for fixed-radius
 * boxes — Modal, TrendCard, PieChart, BarChart, InAppPurchaseCard's featured
 * tier, and Button's outlined variant. Same wobble-ribbon engine as
 * Bubble's outline (the `wobble-svg` package), just applied to a plain rect instead
 * of a live-measured stadium, so this design system reads as one
 * continuous hand-drawn language instead of "one shape wobbles, everything
 * else has a crisp machine border." Only renders the ribbon itself — the
 * parent's own `background` CSS already provides the fill.
 */
export function WobbleBorder({
  width,
  height,
  radius,
  strokeWidth = STROKE_WIDTH,
  color = STROKE_COLOR,
  seed,
  seedTo,
  mix,
  frequency = STROKE_FREQUENCY,
  wiggle = STROKE_WIGGLE,
  smoothen = 0.5,
  widthVariance = STROKE_WIDTH_VARIANCE,
  className,
}: WobbleBorderProps) {
  const ribbonPath = React.useMemo(() => {
    if (width <= 0 || height <= 0) return null;
    const inset = strokeWidth / 2;
    const boundary: BoundarySample[] = roundedRectBoundary(width - strokeWidth, height - strokeWidth, radius).map(
      (p) => ({ ...p, x: p.x + inset, y: p.y + inset }),
    );
    return generateWobbleRibbon(boundary, {
      seed,
      seedTo,
      mix,
      halfWidth: strokeWidth / 2,
      frequency,
      wiggle,
      smoothen,
      widthVariance,
    }).ribbonPath;
  }, [width, height, radius, strokeWidth, seed, seedTo, mix, frequency, wiggle, smoothen, widthVariance]);

  if (!ribbonPath) return null;

  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
    >
      <path d={ribbonPath} fill={color} fillRule="evenodd" />
    </svg>
  );
}
