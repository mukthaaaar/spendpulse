import React, { useMemo } from 'react';
import { AccountItem, Transaction } from '../types/spendpulse';

interface AccountsViewProps {
  accounts: AccountItem[];
  todayTransactions: Transaction[];
  isSyncing: boolean;
  lastSyncLabel: string;
  onSync: () => void;
  onOpenAddAccount: () => void;
  onFilterAccountInDetails: (accountId: string) => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  accounts,
  todayTransactions,
  isSyncing,
  lastSyncLabel,
  onSync,
  onOpenAddAccount,
  onFilterAccountInDetails,
}) => {
  const { totalCheckingAndCash, totalCreditBalances } = useMemo(() => {
    let liquid = 0;
    let credit = 0;
    accounts.forEach((acc) => {
      if (acc.type === 'credit') credit += acc.balance;
      else liquid += acc.balance;
    });
    return { totalCheckingAndCash: liquid, totalCreditBalances: credit };
  }, [accounts]);

  const todaySpendByAccount = useMemo(() => {
    const map = new Map<string, number>();
    todayTransactions.forEach((tx) => {
      map.set(tx.accountId, (map.get(tx.accountId) ?? 0) + tx.amount);
    });
    return map;
  }, [todayTransactions]);

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          <h1 className="font-display text-xl md:text-2xl font-semibold text-on-surface tracking-tight">
            Connected Accounts
          </h1>
          <p className="text-[13px] text-on-surface-variant mt-0.5">
            Real-time balances across linked cards, checking, and cash
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSync}
            disabled={isSyncing}
            className="flex items-center gap-1.5 bg-surface-container text-on-surface text-[13px] font-medium px-3.5 py-2.5 min-h-[44px] rounded-full hover:bg-surface-container-high active:scale-95 transition-all cursor-pointer disabled:opacity-75"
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

          <button
            type="button"
            onClick={onOpenAddAccount}
            className="flex items-center gap-1.5 bg-primary text-on-primary text-[13px] font-semibold px-4 py-2.5 min-h-[44px] rounded-full shadow-xs hover:bg-primary/90 active:scale-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>Link Account</span>
          </button>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="bg-surface-container-lowest rounded-2xl p-4 md:p-5 shadow-xs border border-outline-variant/15">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
            Available Cash & Checking
          </span>
          <div className="mt-1.5 flex items-baseline gap-1">
            <span className="font-display text-2xl md:text-3xl font-bold text-on-surface tabular-nums">
              ${totalCheckingAndCash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <p className="text-xs text-primary font-medium mt-1.5">
            Ready for daily cash flow & Apple Pay
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-4 md:p-5 shadow-xs border border-outline-variant/15">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
            Current Credit Card Balances
          </span>
          <div className="mt-1.5 flex items-baseline gap-1">
            <span className="font-display text-2xl md:text-3xl font-bold text-on-surface tabular-nums">
              ${totalCreditBalances.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-1.5">
            Across {accounts.filter((a) => a.type === 'credit').length} active credit lines
          </p>
        </div>
      </div>

      {/* Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {accounts.map((account) => {
          const spentToday = todaySpendByAccount.get(account.id) ?? 0;
          const utilizationPct =
            account.type === 'credit' && account.limitOrTarget
              ? Math.min(100, Math.round((account.balance / account.limitOrTarget) * 100))
              : null;

          return (
            <div
              key={account.id}
              className="bg-surface-container-lowest rounded-2xl p-4 md:p-5 shadow-xs border border-outline-variant/15 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${account.accentClass}`}
                  >
                    <span className="material-symbols-outlined text-[22px]">
                      {account.icon}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-semibold text-on-surface truncate">
                      {account.name}
                    </h2>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {account.institution} · {account.mask}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono text-lg font-bold text-on-surface tabular-nums block">
                    ${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    {account.type === 'credit' ? 'Statement balance' : 'Available'}
                  </span>
                </div>
              </div>

              {utilizationPct !== null && account.limitOrTarget && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-on-surface-variant">
                    <span>Credit utilization</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {utilizationPct}% of ${account.limitOrTarget.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full bg-secondary transition-all duration-300"
                      style={{ width: `${utilizationPct}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between gap-2">
                <div className="text-xs text-on-surface-variant">
                  Spent today:{' '}
                  <span className="font-mono font-semibold text-on-surface tabular-nums">
                    ${spentToday.toFixed(2)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onFilterAccountInDetails(account.id)}
                  className="text-xs font-semibold text-primary hover:underline min-h-[36px] px-1 cursor-pointer"
                >
                  View activity
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
