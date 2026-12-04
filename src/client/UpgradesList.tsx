import {
  MAX_UPGRADE_LEVEL,
  UPGRADE_CONFIGS,
  UPGRADE_IDS,
  type UpgradeId,
} from '../shared/api';

interface UpgradesListProps {
  coins: number;
  levels: Record<UpgradeId, number>;
  onBuyUpgrade: (id: UpgradeId) => void;
}

export function UpgradesList({
  coins,
  levels,
  onBuyUpgrade,
}: UpgradesListProps) {
  return (
    <div className="space-y-4 p-4">
      {UPGRADE_IDS.map((id) => {
        const config = UPGRADE_CONFIGS[id];
        const currentLevel = levels[id] ?? 0;
        const rawPrice =
          currentLevel < MAX_UPGRADE_LEVEL
            ? config.prices[currentLevel]
            : undefined;
        const isMaxed =
          currentLevel >= MAX_UPGRADE_LEVEL || rawPrice === undefined;
        const canAfford =
          !isMaxed && rawPrice !== undefined && coins >= rawPrice;

        const bonusText =
          id === 'extra_cat_slot'
            ? currentLevel > 0
              ? `+${currentLevel}`
              : '+1'
            : currentLevel > 0
              ? `+${currentLevel * config.bonusPerLevel}%`
              : '+%';

        return (
          <div
            key={id}
            className="rounded-xl border border-zinc-700 bg-zinc-800/80 p-3 text-white"
          >
            <div className="mb-2 text-sm font-semibold">
              {config.label} ( {bonusText} )
            </div>

            <div className="flex items-center justify-between gap-4">
              {/* 5 level pips (idx is already typed as number) */}
              <div
                className="flex items-center gap-2 select-none"
                aria-label={`Level ${currentLevel} of ${MAX_UPGRADE_LEVEL}`}
              >
                {Array.from({ length: MAX_UPGRADE_LEVEL }, (_, idx) => {
                  const filled = idx < currentLevel;
                  return (
                    <span
                      key={idx}
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${
                        filled
                          ? 'bg-amber-400 text-zinc-950'
                          : 'border border-zinc-500 text-zinc-400'
                      }`}
                    >
                      {filled ? '●' : 'o'}
                    </span>
                  );
                })}
              </div>

              {/* Right-side price box or MAX badge */}
              {isMaxed || rawPrice === undefined ? (
                <div
                  aria-disabled="true"
                  className="min-w-20 rounded-lg border border-emerald-500/40 bg-emerald-600/20 px-3 py-1.5 text-center text-xs font-bold tracking-wide text-emerald-300 select-none"
                >
                  MAX
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuyUpgrade(id)}
                  className={`min-w-20 rounded-lg border px-3 py-1.5 text-center text-xs font-bold transition-transform ${
                    canAfford
                      ? 'cursor-pointer border-amber-300 bg-amber-500 text-zinc-950 hover:bg-amber-400 active:scale-95'
                      : 'cursor-not-allowed border-zinc-700 bg-zinc-700/70 text-zinc-400'
                  }`}
                >
                  🪙 {rawPrice}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
