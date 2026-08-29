import React, { useState, useRef, TouchEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, ArrowDown } from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';

interface PullToRefreshProps {
  onRefresh: () => Promise<void> | void;
  children: React.ReactNode;
  disabled?: boolean;
}

export const PullToRefresh: React.FC<PullToRefreshProps> = ({
  onRefresh,
  children,
  disabled = false,
}) => {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startYRef = useRef<number>(0);
  const startXRef = useRef<number>(0);
  const isPullingRef = useRef<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasTriggeredHapticRef = useRef<boolean>(false);

  const THRESHOLD = 64;
  const MAX_PULL = 90;

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (disabled || isRefreshing) return;
    const scrollTop = containerRef.current?.scrollTop || 0;
    if (scrollTop <= 1) {
      startYRef.current = e.touches[0].clientY;
      startXRef.current = e.touches[0].clientX;
      isPullingRef.current = true;
      hasTriggeredHapticRef.current = false;
    } else {
      isPullingRef.current = false;
    }
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (!isPullingRef.current || disabled || isRefreshing) return;
    
    const scrollTop = containerRef.current?.scrollTop || 0;
    if (scrollTop > 1) {
      isPullingRef.current = false;
      if (pullDistance > 0) setPullDistance(0);
      return;
    }

    const currentY = e.touches[0].clientY;
    const currentX = e.touches[0].clientX;
    const diffY = currentY - startYRef.current;
    const diffX = currentX - startXRef.current;

    // Check if primarily vertical downward pull at the top of scroll
    if (diffY > 5 && Math.abs(diffY) > Math.abs(diffX) * 1.2) {
      const resistance = Math.min((diffY - 5) * 0.4, MAX_PULL);
      setPullDistance(resistance);

      if (resistance >= THRESHOLD && !hasTriggeredHapticRef.current) {
        triggerHaptic('medium');
        hasTriggeredHapticRef.current = true;
      } else if (resistance < THRESHOLD && hasTriggeredHapticRef.current) {
        hasTriggeredHapticRef.current = false;
      }
    } else if (diffY <= 0) {
      isPullingRef.current = false;
      if (pullDistance > 0) setPullDistance(0);
    }
  };

  const handleTouchEnd = async () => {
    if (!isPullingRef.current || disabled || isRefreshing) {
      isPullingRef.current = false;
      if (pullDistance > 0) setPullDistance(0);
      return;
    }
    isPullingRef.current = false;

    if (pullDistance >= THRESHOLD) {
      setIsRefreshing(true);
      setPullDistance(50);
      triggerHaptic('success');

      try {
        await Promise.resolve(onRefresh());
      } catch (err) {
        console.error('Pull-to-refresh failed:', err);
      } finally {
        setTimeout(() => {
          setIsRefreshing(false);
          setPullDistance(0);
        }, 300);
      }
    } else {
      setPullDistance(0);
    }
  };

  const progress = Math.min(pullDistance / THRESHOLD, 1);

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative flex-1 w-full min-h-0 overflow-y-auto overscroll-y-contain studysnap-smooth-scroll"
      style={{
        WebkitOverflowScrolling: 'touch',
      }}
    >
      {/* Pull down indicator pill */}
      <AnimatePresence>
        {(pullDistance > 0 || isRefreshing) && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ 
              opacity: Math.max(0.4, progress),
              y: Math.min(pullDistance, 56) - 40
            }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ type: 'spring', damping: 22, stiffness: 280 }}
            className="absolute top-2 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
          >
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-app-card/95 backdrop-blur-xl border border-app-border shadow-lg text-app-text">
              <motion.div
                animate={{ 
                  rotate: isRefreshing ? 360 : progress * 180 
                }}
                transition={{ 
                  repeat: isRefreshing ? Infinity : 0, 
                  duration: isRefreshing ? 0.75 : 0.2, 
                  ease: 'linear' 
                }}
                className="text-app-accent flex items-center justify-center"
              >
                {isRefreshing ? (
                  <RefreshCw size={14} />
                ) : (
                  <ArrowDown size={14} />
                )}
              </motion.div>
              <span className="text-[11px] font-bold tracking-tight italic font-serif">
                {isRefreshing 
                  ? 'Refreshing...' 
                  : progress >= 1 
                    ? 'Release to sync' 
                    : 'Pull to sync'}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic content spring displacement */}
      <div
        style={{
          transform: pullDistance > 0 ? `translateY(${Math.min(pullDistance * 0.6, 32)}px)` : 'none',
          transition: isPullingRef.current ? 'none' : 'transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
        className="w-full min-h-full flex flex-col"
      >
        {children}
      </div>
    </div>
  );
};
