'use client';

import { useEffect, useRef, FC } from 'react';
import { gsap } from 'gsap';

interface GridMotionProps {
  items?: (string | React.ReactNode)[];
}

const GridMotion: FC<GridMotionProps> = ({ items = [] }) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mouseXRef = useRef<number>(0);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      mouseXRef.current = window.innerWidth / 2;
    }

    gsap.ticker.lagSmoothing(0);

    const handleMouseMove = (e: MouseEvent): void => {
      mouseXRef.current = e.clientX;
    };

    const updateMotion = (): void => {
      const maxMoveAmount = 300;
      const baseDuration = 0.8;
      const inertiaFactors = [0.6, 0.4, 0.3, 0.2];

      rowRefs.current.forEach((row, index) => {
        if (row) {
          const direction = index % 2 === 0 ? 1 : -1;
          const moveAmount =
            ((mouseXRef.current / window.innerWidth) * maxMoveAmount - maxMoveAmount / 2) *
            direction;

          gsap.to(row, {
            x: moveAmount,
            duration: baseDuration + inertiaFactors[index % inertiaFactors.length],
            ease: 'power3.out',
            overwrite: 'auto',
          });
        }
      });
    };

    const removeAnimationLoop = gsap.ticker.add(updateMotion);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      removeAnimationLoop();
    };
  }, []);

  const totalItems = 128; // 8 rows × 16 cols = 128 biar pas penuh
  const repeatedItems =
    items.length > 0
      ? Array.from({ length: totalItems }, (_, i) => items[i % items.length])
      : Array.from({ length: totalItems }, (_, i) => `Item ${i + 1}`);

  return (
    <div ref={gridRef} className="h-full w-full overflow-hidden bg-gradient-to-br from-[#f2fcfe] to-[#1c92d2]">
      <section className="w-full h-screen overflow-hidden relative flex items-center justify-center bg-gradient-to-br from-[#f2fcfe] to-[#1c92d2]">
        <div className="gap-1 flex-none relative w-[150vw] h-[150vh] grid grid-rows-8 grid-cols-1 rotate-[-15deg] origin-center z-[2]">
          {Array.from({ length: 8 }, (_, rowIndex) => (
            <div
              key={rowIndex}
              className="grid gap-1 grid-cols-16"
              style={{ willChange: 'transform, filter' }}
              ref={(el) => {
                if (el) rowRefs.current[rowIndex] = el;
              }}
            >
              {Array.from({ length: 16 }, (_, itemIndex) => {
                const content = repeatedItems[rowIndex * 16 + itemIndex];
                if (!content) return null; // 🔹 Hindari kotak kosong

                return (
                  <div key={itemIndex} className="relative">
                    <div className="relative w-full h-full overflow-hidden rounded-[6px] bg-black flex items-center justify-center text-white text-[1rem] opacity-80">
                      {typeof content === 'string' && content.startsWith('http') ? (
                        <div
                          className="w-full h-full bg-cover bg-center absolute top-0 left-0"
                          style={{ backgroundImage: `url(${content})` }}
                        ></div>
                      ) : (
                        <div className="p-2 text-center z-[1]">{content}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default GridMotion;
