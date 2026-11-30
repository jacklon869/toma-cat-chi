import './index.css';

import { navigateTo } from '@devvit/web/client';
import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  return (
    <div className="relative min-h-dvh w-full flex flex-col items-center justify-center overflow-hidden">
      <img
        src= "/title_background.png"
        alt= "Title Screen Backgorund"
        className= "absolute inset-0 h-full w-full object-cover object-center -z-10"
      />
      <div className= "flex flex-col items-center text-center max-w-4xl w-full gap-4">
        <img
          src ="/title_game_name.png"
          alt= "Title Screen Game Name"
          className= "mx-auto w-[480px] sm:w-[620px] max-w-[90vw] h-auto object-contain drop-shadow-xl"
        />
      <div className="flex flex-col items-center gap-2">
        <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-white">
          Hey {context.username ?? 'user'} 👋
        </h1>
        <p className="text-base text-center text-gray-600 dark:text-gray-300">
          Edit{' '}
          <span className="bg-[#e5ebee] dark:bg-gray-700 px-1 py-0.5 rounded">
            src/client/splash.tsx
          </span>{' '}
          to get started.
        </p>
      </div>
      <div className="flex items-center justify-center mt-5">
        <button
          className="flex items-center justify-center bg-[#d93900] dark:bg-orange-600 text-white w-auto h-10 rounded-full cursor-pointer transition-colors px-4 hover:bg-[#c23300] dark:hover:bg-orange-700"
          onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
        >
          Play 
        </button>
      </div>
    </div>
      <footer className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3 text-[0.8em] text-gray-600 dark:text-gray-400">
        <button
          className="cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
          onClick={() => navigateTo('https://developers.reddit.com/docs')}
        >
          Docs
        </button>
        <span className="text-gray-300 dark:text-gray-600">|</span>
        <button
          className="cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
          onClick={() => navigateTo('https://www.reddit.com/r/Devvit')}
        >
          r/Devvit
        </button>
        <span className="text-gray-300 dark:text-gray-600">|</span>
        <button
          className="cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
          onClick={() => navigateTo('https://discord.com/invite/R7yu2wh9Qz')}
        >
          Discord
        </button>
      </footer>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
