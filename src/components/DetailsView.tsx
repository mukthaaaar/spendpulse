import React, { useMemo, useState } from 'react';
import { CATEGORIES, TODAY_ISO } from '../data/initialData';
import { AccountItem, CategoryId, Transaction } from '../types/spendpulse';

interface DetailsViewProps {
  transactions: Transaction[];
  accounts: AccountItem[];
  initialAccountFilter: string | null;
  onClearInitialAccountFilter: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onOpenLogCash: () => void;
}

type TimeRange = 'today' | 'week' | 'all';

export const DetailsView: React.FC<DetailsViewProps> = ({
  transactions,
  accounts,
  initialAccountFilter,
  onClearInitialAccountFilter,
  onSelectTransaction,
  onOpenLogCash,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [accountFilter, setAccountFilter] = useState<string | 'all'>(
    initialAccountFilter ?? 'all'
  );

  // Sync if user clicked "View activity" from Accounts tab
  React.useEffect(() => {
    if (initialAccountFilter) {
      setAccountFilter(initialAccountFilter);
      setTimeRange('all');
      onClearInitialAccountFilter();
    }
  }, [initialAccountFilter, onClearInitialAccountFilter]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (timeRange === 'today' && tx.dateISO !== TODAY_ISO) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (accountFilter !== 'all' && tx.accountId !== accountFilter) return false;
      if (q) {
        const hay = `${tx.merchant} ${tx.location} ${tx.neighborhood} ${tx.accountLabel} ${
          tx.note ?? ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, searchQuery, timeRange, categoryFilter, accountFilter]);

  const groupedByDate = useMemo(() => {
    const groups: { dateISO: string; dateLabel: string; total: number; items: Transaction[] }[] =
      [];
    const map = new Map<string, (typeof groups)[number]>();

    filtered.forEach((tx) => {
      let grp = map.get(tx.dateISO);
      if (!grp) {
        grp = { dateISO: tx.dateISO, dateLabel: tx.dateLabel, total: 0, items: [] };
        map.set(tx.dateISO, grp);
        groups.push(grp);
      }
      grp.items.push(tx);
      grp.total += tx.amount;
    });

    return groups.sort((a, b) => b.dateISO.localeCompare(a.dateISO));
  }, [filtered]);

  const totalFilteredAmount = useMemo(
    () => filtered.reduce((acc, tx) => acc + tx.amount, 0),
    [filtered]
  );

  const handleExportCSV = () => {
    const headers = ['Date', 'Time', 'Merchant', 'Category', 'Amount', 'Account', 'Location'];
    const rows = filtered.map((tx) => [
      tx.dateISO,
      tx.time,
      `"${tx.merchant.replace(/"/g, '""')}"`,
      CATEGORIES[tx.category].label,
      tx.amount.toFixed(2),
      `"${tx.accountLabel.replace(/"/g, '""')}"`,
      `"${tx.location.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spendpulse-ledger-${TODAY_ISO}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          <h1 className="font-display text-xl md:text-2xl font-semibold text-on-surface tracking-tight">
            Transaction Details
          </h1>
          <p className="text-[13px] text-on-surface-variant mt-0.5">
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'} ·{' '}
            <span className="font-mono font-semibold text-on-surface tabular-nums">
              ${totalFilteredAmount.toFixed(2)}
            </span>{' '}
            total
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filtered.length === 0}
            className="flex items-center gap-1.5 bg-surface-container text-on-surface text-[13px] font-medium px-3.5 py-2.5 min-h-[44px] rounded-full hover:bg-surface-container-high active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={onOpenLogCash}
            className="flex items-center gap-1.5 bg-primary text-on-primary text-[13px] font-semibold px-4 py-2.5 min-h-[44px] rounded-full shadow-xs hover:bg-primary/90 active:scale-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {/* Search & Filters Card */}
      <div className="bg-surface-container-lowest rounded-2xl p-3.5 md:p-4 shadow-xs border border-outline-variant/15 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          {/* Search Input */}
          <div className="flex items-center gap-2 flex-1 bg-surface-container-low rounded-xl px-3.5 py-2.5">
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search merchant, neighborhood, or note..."
              className="w-full bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant/70 outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>

          {/* Time Range Segmented Control */}
          <div className="flex items-center gap-1 p-1 bg-surface-container-low rounded-xl shrink-0">
            {(
              [
                { key: 'today', label: 'Today' },
                { key: 'week', label: 'This Week' },
                { key: 'all', label: 'All' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setTimeRange(opt.key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  timeRange === opt.key
                    ? 'bg-surface-container-lowest text-on-surface shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Account Select */}
          <select
            aria-label="Filter by account"
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            className="bg-surface-container-low text-on-surface text-xs font-semibold rounded-xl px-3 py-2.5 outline-none cursor-pointer"
          >
            <option value="all">All Accounts</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name}
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-on-surface text-surface-container-lowest'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
            }`}
          >
            All Categories
          </button>
          {(Object.keys(CATEGORIES) as CategoryId[]).map((catId) => {
            const cat = CATEGORIES[catId];
            const active = categoryFilter === catId;
            return (
              <button
                key={catId}
                type="button"
                onClick={() => setCategoryFilter(active ? 'all' : catId)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grouped Transaction Ledger */}
      {groupedByDate.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-2xl p-8 text-center border border-outline-variant/15 space-y-2">
          <span className="material-symbols-outlined text-[36px] text-on-surface-variant">
            search_off
          </span>
          <p className="text-sm font-medium text-on-surface">No matching transactions</p>
          <p className="text-xs text-on-surface-variant">
            Try clearing your search or selecting another category.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByDate.map((group) => (
            <section key={group.dateISO} className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  {group.dateLabel}
                </h2>
                <span className="font-mono text-xs font-semibold text-on-surface tabular-nums">
                  -${group.total.toFixed(2)}
                </span>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 divide-y divide-outline-variant/15 overflow-hidden shadow-xs">
                {group.items.map((tx) => {
                  const cat = CATEGORIES[tx.category];
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => onSelectTransaction(tx)}
                      className="w-full text-left p-3.5 md:px-4 hover:bg-surface-container-low/50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${cat.tileBgClass} ${cat.tileTextClass}`}
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            {tx.icon}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-on-surface truncate">
                            {tx.merchant}
                          </div>
                          <div className="text-xs text-on-surface-variant truncate mt-0.5">
                            {tx.location} · {tx.accountLabel} ·{' '}
                            <span className={`font-medium ${cat.accentTextClass}`}>
                              {cat.shortLabel}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono text-sm font-bold text-on-surface tabular-nums">
                          -${tx.amount.toFixed(2)}
                        </div>
                        <div className="text-[11px] text-on-surface-variant tabular-nums mt-0.5">
                          {tx.time}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
