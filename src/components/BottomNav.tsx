import React from 'react';
import { TabKey } from '../types/spendpulse';

interface BottomNavProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
}

const NAV_ITEMS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'today', label: 'Today', icon: 'insights' },
  { key: 'accounts', label: 'Accounts', icon: 'account_balance' },
  { key: 'details', label: 'Details', icon: 'receipt_long' },
  { key: 'insights', label: 'Insights', icon: 'bar_chart' },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-surface-container-lowest/95 backdrop-blur-xl border-t border-outline-variant/25 shadow-[0_-2px_12px_rgba(19,27,46,0.04)]"
    >
      <div className="grid grid-cols-4 items-center h-14 px-2">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(item.key)}
              className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] w-full rounded-xl transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary ${
                isActive
                  ? 'text-primary font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[22px] ${
                  isActive ? 'material-symbols-filled' : ''
                }`}
              >
                {item.icon}
              </span>
              <span className="text-[11px] leading-tight mt-0.5 whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
