import React from 'react';
import { ASSETS } from '../data/initialData';
import { TabKey } from '../types/spendpulse';

interface HeaderProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  onOpenLogCash: () => void;
  onOpenProfile: () => void;
}

const TAB_ITEMS: { key: TabKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'accounts', label: 'Accounts' },
  { key: 'details', label: 'Details' },
  { key: 'insights', label: 'Insights' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onOpenLogCash,
  onOpenProfile,
}) => {
  const activeLabel = TAB_ITEMS.find((t) => t.key === activeTab)?.label ?? 'Today';

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-surface-container-lowest/90 backdrop-blur-xl border-b border-outline-variant/25 pt-safe">
      <div className="max-w-6xl mx-auto h-14 md:h-16 px-4 md:px-6 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('today')}
          className="flex items-center gap-2.5 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-primary rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src={ASSETS.logo}
            alt="SpendPulse logo"
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-lg object-cover shrink-0 bg-surface-container-low"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-display text-base font-bold text-on-surface tracking-tight leading-tight">
              SpendPulse
            </span>
            <span className="md:hidden text-[11px] font-medium text-on-surface-variant leading-tight">
              {activeLabel}
            </span>
          </div>
        </button>

        {/* Zone 2: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
          {TAB_ITEMS.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectTab(item.key)}
                className={`relative py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded ${
                  isActive
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-primary" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Profile */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenLogCash}
            className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-semibold shadow-sm hover:bg-primary/90 active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            Log Cash Spend
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open Sarah's profile and settings"
            className="flex items-center justify-center min-w-[44px] min-h-[44px] -mr-1.5 rounded-full active:scale-95 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
          >
            <img
              src={ASSETS.avatarSarah}
              alt="Sarah's profile avatar"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover ring-2 ring-surface-container-highest"
            />
          </button>
        </div>
      </div>
    </header>
  );
};
