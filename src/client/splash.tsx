import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { useEffect, useRef } from 'react';

export const Splash = () => {
  const titleImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !titleImgRef.current) return;

    const sway = titleImgRef.current.animate(
      [
        { transform: 'rotate(-1.5deg) translateY(0px)' },
        { transform: 'rotate(1.5deg) translateY(-4px)' },
        { transform: 'rotate(-1.5deg) translateY(0px)' },
      ],
      {
        duration: 2600,
        iterations: Infinity,
        easing: 'ease-in-out',
      }
    );

    return () => sway.cancel();
  }, []);

  return (
    <div className="relative min-h-dvh w-full flex flex-col items-center justify-center overflow-hidden">
      <img
        src="/title_background.png"
        alt="Title Screen Backgorund"
        className="absolute inset-0 h-full w-full object-cover object-center -z-10"
      />
      <div className="flex flex-col items-center text-center max-w-4xl w-full gap-4">
        <img
          ref={titleImgRef}
          src="/title_game_name.png"
          alt="Title Screen Game Name"
          className="mx-auto w-[480px] sm:w-[620px] max-w-[90vw] h-auto object-contain drop-shadow-xl"
        />
        <div className="flex items-center justify-center mt-5">
          <button
            type="button"
            aria-label="Play"
            className="flex items-center justify-center bg-transparent border-0 p-0 cursor-pointer transition-tranform hover:scale-105 active:scale-95"
            onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
          >
            <img
              src="/title_play.png"
              alt="Title Screen Play Button"
              className="h-10 w-auto object-contain"
            />
          </button>
        </div>
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
