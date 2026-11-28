import React, { useMemo, useState } from 'react';
import { ASSETS, CATEGORIES, TODAY_LABEL } from '../data/initialData';
import { CategoryId, Transaction } from '../types/spendpulse';

interface TodayViewProps {
  todayTransactions: Transaction[];
  dailyCap: number;
  isSyncing: boolean;
  lastSyncLabel: string;
  onSync: () => void;
  onOpenLogCash: () => void;
  onOpenDailyCap: () => void;
  onOpenNeighborhood: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onViewAllTransactions: () => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  todayTransactions,
  dailyCap,
  isSyncing,
  lastSyncLabel,
  onSync,
  onOpenLogCash,
  onOpenDailyCap,
  onOpenNeighborhood,
  onSelectTransaction,
  onViewAllTransactions,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [imgError, setImgError] = useState(false);

  const totalSpent = useMemo(
    () => todayTransactions.reduce((acc, tx) => acc + tx.amount, 0),
    [todayTransactions]
  );

  const remaining = dailyCap - totalSpent;
  const rawPct = dailyCap > 0 ? Math.round((totalSpent / dailyCap) * 100) : 0;
  const clampedPct = Math.min(100, Math.max(0, rawPct));

  // SVG Ring math: r=28 => circumference = 2 * PI * 28 ≈ 175.93
  const circumference = 2 * Math.PI * 28;
  const dashOffset = circumference - (clampedPct / 100) * circumference;

  const pacingStatus = useMemo(() => {
    if (rawPct <= 70) {
      return {
        label: 'Pacing: Great',
        icon: 'energy_savings_leaf',
        iconClass: 'text-primary-container',
        badgeBg: 'bg-surface-container-low text-on-surface',
        barText: 'Safe to spend',
      };
    }
    if (rawPct <= 100) {
      return {
        label: 'Pacing: Steady',
        icon: 'speed',
        iconClass: 'text-tertiary-container',
        badgeBg: 'bg-tertiary-fixed/60 text-on-tertiary-fixed',
        barText: 'Approaching cap',
      };
    }
    return {
      label: 'Pacing: Over Cap',
      icon: 'warning',
      iconClass: 'text-error',
      badgeBg: 'bg-error-container text-on-error-container',
      barText: 'Daily cap exceeded',
    };
  }, [rawPct]);

  const categoryCards = useMemo(() => {
    const totals = new Map<CategoryId, number>();
    todayTransactions.forEach((tx) => {
      totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
    });

    const entries = Array.from(totals.entries())
      .map(([catId, amount]) => ({
        meta: CATEGORIES[catId],
        amount,
        share: totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    return entries;
  }, [todayTransactions, totalSpent]);

  const filteredTransactions = useMemo(() => {
    if (!selectedCategory) return todayTransactions;
    return todayTransactions.filter((tx) => tx.category === selectedCategory);
  }, [todayTransactions, selectedCategory]);

  const neighborhoodsLabel = useMemo(() => {
    const unique = Array.from(new Set(todayTransactions.map((t) => t.neighborhood)));
    if (unique.length === 0) return 'San Francisco';
    if (unique.length === 1) return unique[0];
    return `${unique.slice(0, 2).join(' & ')}`;
  }, [todayTransactions]);

  const ringStroke =
    rawPct > 100 ? '#ba1a1a' : rawPct > 85 ? 'url(#warnGrad)' : 'url(#spendGrad)';

  return (
    <div className="space-y-5">
      {/* Greeting Sub-banner */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex flex-col min-w-0">
          <h1 className="font-display text-xl md:text-2xl font-semibold text-on-surface tracking-tight truncate">
            Good afternoon, Sarah
          </h1>
          <p className="text-[13px] font-medium text-on-surface-variant flex items-center gap-1.5 mt-0.5">
            <span className="material-symbols-outlined text-[16px] text-primary">
              calendar_today
            </span>
            <span>{TODAY_LABEL}</span>
          </p>
        </div>
        <div
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full shadow-xs shrink-0 ${pacingStatus.badgeBg}`}
        >
          <span className={`material-symbols-outlined text-[18px] ${pacingStatus.iconClass}`}>
            {pacingStatus.icon}
          </span>
          <span className="text-[11px] font-semibold tracking-wide whitespace-nowrap">
            {pacingStatus.label}
          </span>
        </div>
      </div>

      {/* Main Responsive Grid: 1 column on mobile, 12-col split on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (Hero Cash Flow + Categories + Neighborhood on Desktop) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Hero Daily Cash Flow Widget */}
          <section
            aria-label="Daily Cash Flow"
            className="bg-surface-container-lowest rounded-2xl p-4 md:p-5 shadow-xs border border-outline-variant/15"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">
                  Daily Cash Flow
                </span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="font-display text-base font-semibold text-on-surface-variant">
                    $
                  </span>
                  <span className="font-display text-[28px] md:text-[34px] leading-tight font-bold text-on-surface tracking-tight tabular-nums">
                    {totalSpent.toFixed(2)}
                  </span>
                  <span className="text-xs text-on-surface-variant">spent today</span>
                </div>
                <p className="text-[13px] font-medium text-on-surface-variant mt-1">
                  Budget:{' '}
                  <span className="font-mono font-semibold text-on-surface tabular-nums">
                    ${dailyCap.toFixed(2)}
                  </span>{' '}
                  daily cap
                </p>
              </div>

              {/* Circular SVG Progress Ring */}
              <div className="relative flex items-center justify-center shrink-0 w-20 h-20">
                <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 72 72">
                  <defs>
                    <linearGradient id="spendGrad" x1="0%" x2="100%" y1="0%" y2="100%">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#4b41e1" />
                    </linearGradient>
                    <linearGradient id="warnGrad" x1="0%" x2="100%" y1="0%" y2="100%">
                      <stop offset="0%" stopColor="#e29100" />
                      <stop offset="100%" stopColor="#ba1a1a" />
                    </linearGradient>
                  </defs>
                  <circle
                    className="text-surface-container"
                    cx="36"
                    cy="36"
                    fill="none"
                    r="28"
                    stroke="currentColor"
                    strokeWidth="6.5"
                  />
                  <circle
                    className="transition-all duration-500 ease-out"
                    cx="36"
                    cy="36"
                    fill="none"
                    r="28"
                    stroke={ringStroke}
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                    strokeWidth="6.5"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="font-display text-sm font-bold text-on-surface leading-none tabular-nums">
                    {rawPct}%
                  </span>
                  <span className="text-[10px] font-medium text-on-surface-variant mt-0.5">
                    used
                  </span>
                </div>
              </div>
            </div>

            {/* Remaining Balance Strip */}
            <div
              className={`mt-4 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 ${
                remaining >= 0 ? 'bg-surface-container-low' : 'bg-error-container/60'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`material-symbols-outlined text-[16px] shrink-0 ${
                    remaining >= 0 ? 'text-primary' : 'text-error'
                  }`}
                >
                  {remaining >= 0 ? 'check_circle' : 'error'}
                </span>
                <span className="text-[13px] font-medium text-on-surface truncate">
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      remaining >= 0 ? 'text-primary' : 'text-error'
                    }`}
                  >
                    ${Math.abs(remaining).toFixed(2)}
                  </span>{' '}
                  {remaining >= 0 ? 'remaining today' : 'over daily cap'}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-on-surface-variant whitespace-nowrap shrink-0">
                {pacingStatus.barText}
              </span>
            </div>

            {/* Quick Action Interactive Buttons */}
            <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-0.5 no-scrollbar">
              <button
                type="button"
                onClick={onOpenLogCash}
                className="flex items-center gap-1.5 bg-primary text-on-primary text-[13px] font-semibold px-3.5 py-2.5 min-h-[44px] rounded-full shrink-0 shadow-xs hover:bg-primary/90 active:scale-95 transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Log Cash Spend</span>
              </button>

              <button
                type="button"
                onClick={onOpenDailyCap}
                className="flex items-center gap-1.5 bg-surface-container text-on-surface text-[13px] font-medium px-3.5 py-2.5 min-h-[44px] rounded-full shrink-0 hover:bg-surface-container-high active:scale-95 transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="material-symbols-outlined text-[16px] text-secondary">
                  tune
                </span>
                <span>Set Daily Cap</span>
              </button>

              <button
                type="button"
                onClick={onSync}
                disabled={isSyncing}
                className="flex items-center gap-1.5 bg-surface-container text-on-surface text-[13px] font-medium px-3.5 py-2.5 min-h-[44px] rounded-full shrink-0 hover:bg-surface-container-high active:scale-95 transition-all whitespace-nowrap cursor-pointer disabled:opacity-75 focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span
                  className={`material-symbols-outlined text-[16px] text-primary ${
                    isSyncing ? 'animate-spin' : ''
                  }`}
                >
                  sync
                </span>
                <span>{isSyncing ? 'Syncing...' : `Sync (${lastSyncLabel})`}</span>
              </button>
            </div>
          </section>

          {/* Category Breakdown Carousel / Grid */}
          <section aria-label="Today's Categories" className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm">
                <h2 className="font-display text-base font-semibold text-on-surface">
                  Today’s Categories
                </h2>
                <span className="text-xs font-semibold text-secondary">
                  · {categoryCards.length} active
                </span>
              </div>
              {selectedCategory ? (
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  Show all categories
                </button>
              ) : (
                <span className="text-[11px] font-medium text-on-surface-variant md:hidden">
                  Swipe for more
                </span>
              )}
            </div>

            {categoryCards.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-2xl p-6 text-center text-sm text-on-surface-variant">
                No spending categories recorded today yet.
              </div>
            ) : (
              <div className="flex md:grid md:grid-cols-4 gap-2.5 overflow-x-auto md:overflow-visible -mx-4 px-4 md:mx-0 md:px-0 pb-1 no-scrollbar">
                {categoryCards.map(({ meta, amount, share }) => {
                  const isSelected = selectedCategory === meta.id;
                  return (
                    <button
                      key={meta.id}
                      type="button"
                      onClick={() =>
                        setSelectedCategory((prev) => (prev === meta.id ? null : meta.id))
                      }
                      className={`min-w-[144px] md:min-w-0 text-left bg-surface-container-lowest rounded-xl p-3.5 shadow-xs flex flex-col justify-between shrink-0 transition-all cursor-pointer border ${
                        isSelected
                          ? 'border-primary ring-2 ring-primary/20'
                          : 'border-outline-variant/15 hover:border-outline-variant/50'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full gap-2">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${meta.tileBgClass} ${meta.tileTextClass}`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {meta.icon}
                          </span>
                        </div>
                        <span className={`text-xs font-semibold tabular-nums ${meta.accentTextClass}`}>
                          {share}%
                        </span>
                      </div>

                      <div className="mt-3 w-full">
                        <span className="text-xs text-on-surface-variant block truncate">
                          {meta.label}
                        </span>
                        <span className="font-mono text-base font-bold text-on-surface tabular-nums">
                          ${amount.toFixed(2)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Neighborhood Pulse Micro Visual */}
          <button
            type="button"
            onClick={onOpenNeighborhood}
            className="w-full text-left bg-surface-container-lowest rounded-2xl p-3.5 shadow-xs border border-outline-variant/15 hover:border-outline-variant/45 transition-all flex items-center gap-3.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
          >
            <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-surface-container">
              {!imgError ? (
                <img
                  src={ASSETS.sfMarketStreet}
                  alt="Downtown San Francisco Market Street intersection"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-surface-container to-surface-container-high text-primary">
                  <span className="material-symbols-outlined text-[24px]">location_city</span>
                </div>
              )}
              <div className="absolute inset-0 bg-primary/10 pointer-events-none" />
            </div>

            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[11px] font-bold tracking-wider uppercase text-primary">
                Neighborhood Pulse
              </span>
              <span className="text-sm font-semibold text-on-surface truncate mt-0.5">
                {neighborhoodsLabel}
              </span>
              <span className="text-xs text-on-surface-variant truncate">
                {todayTransactions.length}{' '}
                {todayTransactions.length === 1 ? 'purchase' : 'purchases'} registered on-the-go
              </span>
            </div>

            <span className="material-symbols-outlined text-on-surface-variant text-[20px] shrink-0">
              near_me
            </span>
          </button>
        </div>

        {/* Right Column: Today's Transactions Feed */}
        <section
          aria-label="Today's Transactions"
          className="lg:col-span-5 flex flex-col space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-semibold text-on-surface">
                {selectedCategory
                  ? `${CATEGORIES[selectedCategory].label}`
                  : 'Today’s Transactions'}
              </h2>
              <span className="text-xs font-medium text-on-surface-variant">
                · {filteredTransactions.length}{' '}
                {filteredTransactions.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            <button
              type="button"
              onClick={onViewAllTransactions}
              className="text-[13px] font-semibold text-primary hover:underline min-h-[36px] px-1 cursor-pointer"
            >
              View all
            </button>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl p-6 text-center border border-outline-variant/15 space-y-3">
              <span className="material-symbols-outlined text-[32px] text-on-surface-variant">
                receipt_long
              </span>
              <p className="text-sm text-on-surface-variant">
                No transactions match this filter today.
              </p>
              <button
                type="button"
                onClick={selectedCategory ? () => setSelectedCategory(null) : onOpenLogCash}
                className="px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-semibold cursor-pointer"
              >
                {selectedCategory ? 'Clear Filter' : 'Log Cash Spend'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col space-y-2">
              {filteredTransactions.map((tx) => {
                const cat = CATEGORIES[tx.category];
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onSelectTransaction(tx)}
                    className="w-full text-left bg-surface-container-lowest rounded-xl p-3.5 shadow-xs border border-outline-variant/15 hover:border-outline-variant/45 hover:shadow-sm transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${cat.tileBgClass} ${cat.tileTextClass}`}
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            {tx.icon}
                          </span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-semibold text-on-surface truncate">
                            {tx.merchant}
                          </span>
                          <div className="flex items-center gap-1 text-on-surface-variant mt-0.5">
                            <span className="material-symbols-outlined text-[14px] shrink-0">
                              location_on
                            </span>
                            <span className="text-xs truncate">{tx.location}</span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-1.5 text-[11px] font-medium text-on-surface-variant">
                            <span className="truncate">{tx.accountLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-semibold shrink-0 ${cat.accentTextClass}`}>
                              {cat.shortLabel}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end shrink-0">
                        <span className="font-mono text-[15px] font-bold text-on-surface tabular-nums">
                          -${tx.amount.toFixed(2)}
                        </span>
                        <span className="text-[11px] font-medium text-on-surface-variant mt-1 tabular-nums">
                          {tx.time}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
