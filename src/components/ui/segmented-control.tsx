'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface SegmentedControlOption<T extends string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  title?: string;
}

export interface SegmentedControlProps<T extends string> {
  value: T;
  onValueChange: (value: T) => void;
  options: SegmentedControlOption<T>[];
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
  gridClassName?: string;
  ariaLabel?: string;
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

export function SegmentedControl<T extends string>({
  value,
  onValueChange,
  options,
  size = 'md',
  fullWidth = false,
  className,
  gridClassName,
  ariaLabel,
}: SegmentedControlProps<T>) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const itemRefs = React.useRef<Map<T, HTMLButtonElement>>(new Map());
  const hasMeasuredRef = React.useRef(false);

  const [thumb, setThumb] = React.useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    ready: boolean;
  }>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const [animateThumb, setAnimateThumb] = React.useState(false);

  const measure = React.useCallback(() => {
    const activeEl = itemRefs.current.get(value);
    if (!activeEl) return;

    const nextLeft = activeEl.offsetLeft;
    const nextTop = activeEl.offsetTop;
    const nextWidth = activeEl.offsetWidth;
    const nextHeight = activeEl.offsetHeight;

    if (nextWidth === 0 || nextHeight === 0) return;

    setThumb({
      left: nextLeft,
      top: nextTop,
      width: nextWidth,
      height: nextHeight,
      ready: true,
    });

    if (!hasMeasuredRef.current) {
      hasMeasuredRef.current = true;
      requestAnimationFrame(() => {
        setAnimateThumb(true);
      });
    }
  }, [value]);

  useIsomorphicLayoutEffect(() => {
    measure();
  }, [measure, options, size, fullWidth, gridClassName]);

  React.useEffect(() => {
    const container = containerRef.current;
    const activeEl = itemRefs.current.get(value);
    if (typeof ResizeObserver === 'undefined' || !container) return;

    const observer = new ResizeObserver(() => {
      measure();
    });
    observer.observe(container);
    if (activeEl) {
      observer.observe(activeEl);
    }

    return () => observer.disconnect();
  }, [measure, value]);

  const setItemRef = React.useCallback(
    (optValue: T) => (el: HTMLButtonElement | null) => {
      if (el) {
        itemRefs.current.set(optValue, el);
      } else {
        itemRefs.current.delete(optValue);
      }
    },
    []
  );

  const sizeClasses = size === 'sm' ? 'h-7 px-3 text-xs' : 'h-8 px-3.5 text-sm';

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'relative p-1 rounded-xl glass-track squircle select-none',
        gridClassName
          ? gridClassName
          : fullWidth
            ? 'flex w-full items-center'
            : 'inline-flex items-center',
        className
      )}
    >
      {thumb.ready && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute left-0 top-0 rounded-lg glass-pill-active squircle glass-pill-transition',
            animateThumb &&
              'transition-[transform,width,height] duration-300 glass-spring-ease'
          )}
          style={{
            width: `${thumb.width}px`,
            height: `${thumb.height}px`,
            transform: `translate3d(${thumb.left}px, ${thumb.top}px, 0)`,
          }}
        />
      )}

      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={setItemRef(opt.value)}
            type="button"
            role="tab"
            aria-selected={isActive}
            title={opt.title}
            onClick={() => onValueChange(opt.value)}
            className={cn(
              'relative z-10 inline-flex items-center justify-center gap-1.5 rounded-lg font-bold whitespace-nowrap transition-colors duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
              sizeClasses,
              fullWidth && !gridClassName && 'flex-1',
              isActive
                ? 'text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {opt.icon && <span className="inline-flex shrink-0">{opt.icon}</span>}
            <span>{opt.label}</span>
            {opt.badge !== undefined && opt.badge !== null && (
              <span
                className={cn(
                  'text-[11px] px-1.5 py-0.5 rounded-md font-bold leading-none transition-colors',
                  isActive
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'bg-muted/80 text-muted-foreground'
                )}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

