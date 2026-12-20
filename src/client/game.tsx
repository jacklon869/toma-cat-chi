import './index.css';

import { StrictMode } from 'react';
import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';

import type { Player } from '../shared/api';
import { CatPlayArea } from './catPlayArea';

import { useRef, useState } from 'react';
import { UpgradeId, UpgradeRequest, MAX_UPGRADE_LEVEL } from '../shared/api';
import { UPGRADE_CONFIGS, UPGRADE_IDS } from '../shared/api';
import type { CatSlots } from '../shared/api';
import { AdoptionTab } from './AdoptionTab';
import { UpgradesList } from './UpgradesList';

type ShopCategory = 'Adopt' | 'Upgrades' | 'Items';

const TABS: { id: ShopCategory; label: string }[] = [
  { id: 'Adopt', label: 'Adoption' },
  { id: 'Upgrades', label: 'Upgrades' },
  { id: 'Items', label: 'Item Shop' },
];

export const App = () => {
  const [player, setPlayer] = useState<Player | null>(null);
  const [coins, setCoins] = useState(0);

  useEffect(() => {
    const loadPlayer = async () => {
      const res = await fetch('/api/player');
      if (!res.ok) {
        console.error('Failed to load player', res.status);
        return;
      }
      const data: Player = await res.json();
      setPlayer(data);
      setCoins(data.currency);
      console.log(player);
    };

    loadPlayer().catch(console.error);
  }, []);

  const [isShopOpen, setIsShopOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ShopCategory>('Upgrades');
  const [isAdopting, setIsAdopting] = useState(false);
  const [adoptionError, setAdoptionError] = useState<string | null>(null);
  const adoptingRef = useRef(false);

  const handleBuyUpgrade = async (id: UpgradeId) => {
    if (!UPGRADE_IDS.includes(id)) return;
    if (player === null) return;

    const currentLevel = player.upgrades[id] ?? 0;
    if (currentLevel >= MAX_UPGRADE_LEVEL) return;

    const cost = UPGRADE_CONFIGS[id].prices[currentLevel];
    if (cost === undefined || coins < cost) return;
    console.log(player.upgrades[id]);
    setCoins((prev) => prev - cost);
    const payload: UpgradeRequest = {
      type: id,
      level: currentLevel + 1,
    };

    const res = await fetch('/api/player/upgrades', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    console.log('Purchase response:', res.status, data);

    if (!res.ok) {
      console.error('Purchase failed:', data);
      return;
    }
    setPlayer(data);
    setCoins(data.currency);
  };

  const [isResetting, setIsResetting] = useState(false);

  const handleResetTestData = async () => {
    setIsResetting(true);
    try {
      // 1. Optional: call a dev reset endpoint if your backend stores test player records
      const res = await fetch('/api/player/delete', { method: 'DELETE' });
      if (!res.ok) {
        console.warn('Server reset endpoint returned:', res.status);
      }
    } catch (err) {
      console.warn(
        'No server reset endpoint available, clearing local state only:',
        err
      );
    } finally {
      // 2. Clear any localStorage test keys if used
      localStorage.removeItem('player');
      localStorage.removeItem('coins');
      localStorage.removeItem('upgradeLevels');

      // 3. Reset React state to fresh defaults
      setCoins(0);
      setPlayer((prev) =>
        prev
          ? {
              ...prev,
              currency: 0,
              cats: [],
              catLimit: 1,
              upgrades: {
                extra_cat_slot: 0,
                currency_boost: 0,
                happiness_boost: 0,
              },
              lastUpdated: Date.now(),
            }
          : null
      );
      setIsResetting(false);
    }
  };

  const adoptCat = async (slot: CatSlots) => {
    if (adoptingRef.current) return;
    adoptingRef.current = true;
    setIsAdopting(true);
    setAdoptionError(null);
    try {
      const res = await fetch('/api/player/adopt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(slot),
      });
      if (!res.ok) {
        const error: unknown = await res.json();
        const message =
          typeof error === 'object' && error !== null && 'message' in error &&
          typeof error.message === 'string'
            ? error.message
            : 'Could not adopt this cat.';
        setAdoptionError(message);
        return;
      }
      const updated: Player = await res.json();
      setPlayer(updated);
      setCoins(updated.currency);
    } catch (err) {
      console.error('Failed to adopt cat:', err);
      setAdoptionError('Could not adopt this cat. Please try again.');
    } finally {
      adoptingRef.current = false;
      setIsAdopting(false);
    }
  };

  return (
    <div className="relative min-h-dvh w-full flex flex-col items-center justify-center pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <img
        className="fixed inset-0 h-dvh w-full object-cover object-center -z-10 pointer-events-none select-none"
        src="/title_background.png"
        alt=""
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={isResetting}
          onClick={handleResetTestData}
          className="px-3 py-2 rounded-full bg-red-600/80 hover:bg-red-500 active:scale-95 disabled:opacity-50 text-white font-semibold text-xs shadow-md cursor-pointer transition-transform"
        >
          Reset
          {isResetting ? 'Resetting...' : 'Reset Data'}
        </button>
      </div>
      {/* Top HUD Bar */}
      <div className="relative min-h-dvh w-full overflow-hidden">
        <div className="flex items-center justify-between p-4 pt-[env(safe-area-inset-top)]">
          <div className="px-3 py-1.5 rounded-full bg-black/60 text-amber-300 font-semibold text-sm">
            Coins 🪙 {coins}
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setIsShopOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-zinc-900/80 backfrop-blur-md border border-white/15 text-white shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-zinc-950/30">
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
              <div className="grid grid-cols-3 border-b border-white/10 bg-zinc-950/40">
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
              <div className="max-h-[60dvh] overflow-y-auto">
                {activeTab === 'Adopt' && player && (
                  <>
                    <AdoptionTab
                      coins={coins}
                      slots={player.offers}
                      isAdopting={isAdopting}
                      hasRoom={player.cats.length < player.catLimit}
                      onAdopt={adoptCat}
                    />
                    {adoptionError && (
                      <p role="alert" className="px-4 pb-4 text-center text-sm text-red-400">
                        {adoptionError}
                      </p>
                    )}
                  </>
                )}
                {activeTab === 'Upgrades' && player && (
                  <UpgradesList
                    coins={coins}
                    levels={player.upgrades}
                    onBuyUpgrade={handleBuyUpgrade}
                  />
                )}
                {activeTab === 'Items' && (
                  <p className="text-sm text-zinc-400 text-center py-6">
                    Tab 3 items go here
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      {player && <CatPlayArea cats={player.cats} />}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
