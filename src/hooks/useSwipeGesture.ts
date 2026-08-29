import { useEffect, useRef } from 'react';

interface SwipeGestureOptions {
  onSwipeRight?: () => void;
  onSwipeLeft?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  edgeThresholdPx?: number; // Only trigger if touch started near the screen edge (e.g. for back gesture)
  minDistancePx?: number;
  maxOrthogonalPx?: number;
}

export function useSwipeGesture(options: SwipeGestureOptions) {
  const {
    onSwipeRight,
    onSwipeLeft,
    onSwipeUp,
    onSwipeDown,
    edgeThresholdPx = 40,
    minDistancePx = 50,
    maxOrthogonalPx = 60,
  } = options;

  const startX = useRef<number>(0);
  const startY = useRef<number>(0);
  const isEdgeStart = useRef<boolean>(false);

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      startX.current = touch.clientX;
      startY.current = touch.clientY;
      isEdgeStart.current = touch.clientX <= edgeThresholdPx;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.changedTouches.length !== 1) return;
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - startX.current;
      const deltaY = touch.clientY - startY.current;

      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      // Horizontal swipe
      if (absX >= minDistancePx && absY <= maxOrthogonalPx) {
        if (deltaX > 0) {
          // Swipe Right
          if (onSwipeRight && (!edgeThresholdPx || isEdgeStart.current || absX > 100)) {
            onSwipeRight();
          }
        } else {
          // Swipe Left
          if (onSwipeLeft) {
            onSwipeLeft();
          }
        }
      }

      // Vertical swipe
      if (absY >= minDistancePx && absX <= maxOrthogonalPx) {
        if (deltaY > 0) {
          if (onSwipeDown) onSwipeDown();
        } else {
          if (onSwipeUp) onSwipeUp();
        }
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [onSwipeRight, onSwipeLeft, onSwipeUp, onSwipeDown, edgeThresholdPx, minDistancePx, maxOrthogonalPx]);
}
