import * as React from 'react';
import { Button as BaseButton } from '@base-ui/react/button';
import { WobbleBorder } from '../../WobbleBorder';
import { useElementSize } from '../../useElementSize';
import { useSeedMorph } from '../../useSeedMorph';
import { Sparks } from '../../Sparks';
import { STROKE_FREQUENCY } from '../../strokeDefaults';
import styles from './Button.module.css';

export type ButtonVariant = 'filled' | 'outlined' | 'ghost';

export interface ButtonProps extends React.ComponentProps<typeof BaseButton> {
  variant?: ButtonVariant;
  /** Whether the outlined variant's hand-drawn border renders at all. Only affects `variant="outlined"`. @default true */
  showStroke?: boolean;
  /** How tightly the hand-drawn border wobbles along its own length — higher reads as a shakier, denser line. Only affects `variant="outlined"`. @default 0.05 */
  strokeFrequency?: number;
}

const BASE_SEED = 10;

export const Button = React.forwardRef<HTMLElement, ButtonProps>(
  function Button(
    {
      variant = 'filled',
      showStroke = true,
      strokeFrequency = STROKE_FREQUENCY,
      className,
      children,
      onPointerEnter,
      onClick,
      ...props
    },
    ref,
  ) {
    const [setRef, size] = useElementSize<HTMLElement>(ref);
    const [burstKey, setBurstKey] = React.useState(0);
    // Re-rolled on every hover-in so the outline redraws with a fresh wobble
    // each time, instead of jittering continuously while hovered. The new
    // seed is morphed to rather than swapped in, so the line flows into its
    // next shape instead of popping.
    const { seed, seedTo, mix, morphTo } = useSeedMorph(BASE_SEED);
    const classes = [styles.button, styles[variant], className].filter(Boolean).join(' ');

    return (
      <BaseButton
        ref={setRef}
        className={classes}
        onPointerEnter={
          variant === 'outlined'
            ? (event) => {
                if (!props.disabled) morphTo(seed + 7);
                onPointerEnter?.(event);
              }
            : onPointerEnter
        }
        onClick={
          variant === 'outlined'
            ? (event) => {
                if (!props.disabled) setBurstKey((k) => k + 1);
                onClick?.(event);
              }
            : onClick
        }
        {...props}
      >
        {variant === 'outlined' && (
          <>
            {showStroke && (
              <WobbleBorder
                width={size.width}
                height={size.height}
                radius={10}
                seed={seed}
                seedTo={seedTo}
                mix={mix}
                frequency={strokeFrequency}
              />
            )}
            {burstKey > 0 && <Sparks key={burstKey} />}
          </>
        )}
        {children}
      </BaseButton>
    );
  },
);
