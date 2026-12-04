import './index.css';

import { StrictMode } from 'react';
import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { UpgradeId } from '../shared/api';

type ShopCategory = 'Upgrades' | 'P2' | 'P3';

interface UpgradeDisplayInfo {
  name: string;
  price: number;
  description: string;
  icon: string;
}

const TABS: { id: ShopCategory; label: string }[] = [
  { id: 'Upgrades', label: 'Upgrades' },
  { id: 'P2', label: 'Tab 2' },
  { id: 'P3', label: 'Tab 3' },
];
import type { Player } from '../shared/api';

export const App = () => {
  useEffect(() => {
    const loadPlayer = async () => {
      const res = await fetch('/api/player');
      if (!res.ok) {
        console.error('Failed to load player', res.status);
        return;
      }
      const player: Player = await res.json();
      console.log(player);
    };

    loadPlayer().catch(console.error);
  }, []);

  const [isShopOpen, setIsShopOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ShopCategory>('Upgrades');
  const [coins, setCoins] = useState(250);
  const [ownedUpgrades, setOwnedUpgrades] = useState<string[]>([]);

  const handleBuyUpgrade = (id: UpgradeId) => {
    const item = UPGRADE_DETAILS[id];
    if (ownedUpgrades.includes(id) || coins < item.price) return;

    setCoins((prev) => prev - item.price);
    setOwnedUpgrades((prev) => [...prev, id]);
  };

  return (
    <div className="relative min-h-dvh w-full flex flex-col items-center justify-center pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <img
        className="fixed inset-0 h-dvh w-full object-cover object-center -z-10 pointer-events-none select-none"
        src="/title_background.png"
        alt=""
      />
      {/* Top HUD Bar */}
      <div className="relative min-h-dvh w-full overflow-hidden">
        <div className="flex items-center justify-between p-4 pt-[env(safe-area-inset-top)]">
          <div className="px-3 py-1.5 rounded-full bg-black/60 text-amber-300 font-semibold text-sm">
            Coins O {coins}
          </div>

          <button
            type="button"
            onClick={() => setIsShopOpen(true)}
            className="px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-400 active:scale-95 text-black font-bold text-sm shadow-md cursor-pointer transition-transform"
          >
            Shop
          </button>
        </div>

        <main className="flex flex-col items-center justify-center">
          {/*...*/}
        </main>

        {/* Shop Overlay Model */}
        {isShopOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={() => setIsShopOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-zinc-900 border border-zinc-700 text-white shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-bold">Shop</h2>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-zinc-800 text-amber-300 font-semibold">
                    Coins o {coins}
                  </span>
                </div>

                <button
                  type="button"
                  aria-label="Close Shop"
                  onClick={() => setIsShopOpen(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-zinc 800 hover:bg-zinc-700 text-zinc-300 cursor-pointer"
                >
                  X
                </button>
              </div>
              {/* Category Tabs */}
              <div className="grid grid-cols-3 border-b border-zinc-800 bg-zinc-950/60">
                {TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'text-amber-400 border-b-2 border-amber-400 bg-zinc-900'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              {/* Tab Content */}
              <div className="p-4 space-y-3 max-h-[60dvh] overflow-y-auto">
                {activeTab === 'upgrades' &&
                  UPGRADE_IDS.map((id) => {
                    const item = UPGRADE_DETAILS[id];
                    const isOwned = ownedUpgrades.include(id);
                    const canAfford = coins >= item.price;

                    return (
                      <div
                        key={id}
                        className="flex items-center justify-between gap-3 p-3 roundd-xl bg-zinc-800/80 border border-zinc-700/70"
                      >
                        <div className="flex items-center gap-3">
                          <span className="tex-2xl">{item.icon}</span>
                          <div>
                            <p className="font-semibold text-sm">{item.name}</p>
                            <p className="text-xs test-zinc-400">
                              {item.description}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isOwned || !canAfford}
                          onClick={() => handleBuyUpgrade(id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition-transform ${
                            isOwned
                              ? 'bg-emerald-600/30 text-emerald-300 cursor-default'
                              : canAfford
                                ? 'bg-amber-500 hover:bg-amber-400 active:scale-95 text-black cursor-pointer'
                                : 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
                          }`}
                        >
                          {isOwned ? 'Owned' : `Coins ${item.price}`}
                        </button>
                      </div>
                    );
                  })}
                {activeTab === 'P2' && (
                  <p className="text-sm text-zinc-400 text-center py-6">
                    Tab 2 items go here
                  </p>
                )}
                {activeTab === 'P3' && (
                  <p className="text-sm text-zinc-400 text-center py-6">
                    Tab 3 items go here
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
