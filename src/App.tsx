import { useCallback, useEffect, useMemo, useState } from 'react';
import { AccountsView } from './components/AccountsView';
import { BottomNav } from './components/BottomNav';
import { DetailsView } from './components/DetailsView';
import { Header } from './components/Header';
import { InsightsView } from './components/InsightsView';
import {
  AddAccountModal,
  DailyCapModal,
  LogCashModal,
  NeighborhoodModal,
  ProfileModal,
  TransactionDetailModal,
} from './components/Modals';
import { TodayView } from './components/TodayView';
import {
  CATEGORIES,
  INITIAL_ACCOUNTS,
  INITIAL_TRANSACTIONS,
  TODAY_ISO,
  TODAY_LABEL,
} from './data/initialData';
import { AccountItem, CategoryId, TabKey, Transaction } from './types/spendpulse';

const STORAGE_KEYS = {
  transactions: 'spendpulse_transactions_v1',
  dailyCap: 'spendpulse_daily_cap_v1',
  accounts: 'spendpulse_accounts_v1',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadStored(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS)
  );
  const [dailyCap, setDailyCap] = useState<number>(() =>
    loadStored(STORAGE_KEYS.dailyCap, 120)
  );
  const [accounts, setAccounts] = useState<AccountItem[]>(() =>
    loadStored(STORAGE_KEYS.accounts, INITIAL_ACCOUNTS)
  );

  // Interactive modal & toast states
  const [isLogCashOpen, setIsLogCashOpen] = useState(false);
  const [isDailyCapOpen, setIsDailyCapOpen] = useState(false);
  const [isNeighborhoodOpen, setIsNeighborhoodOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [detailsAccountFilter, setDetailsAccountFilter] = useState<string | null>(null);

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncLabel, setLastSyncLabel] = useState('Just now');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
    } catch {
      // ignore storage quota issues
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.dailyCap, JSON.stringify(dailyCap));
    } catch {
      // ignore
    }
  }, [dailyCap]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
    } catch {
      // ignore
    }
  }, [accounts]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const todayTransactions = useMemo(
    () => transactions.filter((tx) => tx.dateISO === TODAY_ISO),
    [transactions]
  );

  const handleSync = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    window.setTimeout(() => {
      setIsSyncing(false);
      setLastSyncLabel('Just now');
      const bankCount = accounts.filter((a) => a.type !== 'cash').length;
      showToast(`${bankCount} bank accounts refreshed`);
    }, 950);
  };

  const handleAddCashTransaction = (payload: {
    amount: number;
    merchant: string;
    category: CategoryId;
    location: string;
    neighborhood: string;
    accountId: string;
    note?: string;
  }) => {
    const account = accounts.find((a) => a.id === payload.accountId);
    const now = new Date();
    const formattedTime = now.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      merchant: payload.merchant,
      amount: payload.amount,
      category: payload.category,
      location: payload.location,
      neighborhood: payload.neighborhood,
      accountId: payload.accountId,
      accountLabel: account ? `${account.institution.split(' ')[0]} ${account.mask}` : 'Cash Wallet',
      time: formattedTime,
      dateISO: TODAY_ISO,
      dateLabel: TODAY_LABEL,
      icon: CATEGORIES[payload.category].icon,
      note: payload.note,
      isCash: payload.accountId === 'cash-wallet',
    };

    setTransactions((prev) => [newTx, ...prev]);

    // Update account balance cleanly
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== payload.accountId) return acc;
        if (acc.type === 'credit') {
          return { ...acc, balance: Math.round((acc.balance + payload.amount) * 100) / 100 };
        }
        return {
          ...acc,
          balance: Math.max(0, Math.round((acc.balance - payload.amount) * 100) / 100),
        };
      })
    );

    showToast(`Recorded $${payload.amount.toFixed(2)} at ${payload.merchant}`);
  };

  const handleUpdateTransactionCategory = (txId: string, category: CategoryId) => {
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === txId
          ? { ...tx, category, icon: CATEGORIES[category].icon }
          : tx
      )
    );
    setSelectedTransaction((prev) =>
      prev && prev.id === txId
        ? { ...prev, category, icon: CATEGORIES[category].icon }
        : prev
    );
    showToast(`Updated category to ${CATEGORIES[category].label}`);
  };

  const handleDeleteTransaction = (txId: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== txId));
    showToast('Transaction removed from ledger');
  };

  const handleSaveDailyCap = (newCap: number) => {
    setDailyCap(newCap);
    showToast(`Daily cap locked at $${newCap.toFixed(2)}`);
  };

  const handleAddAccount = (acc: {
    name: string;
    institution: string;
    mask: string;
    type: 'credit' | 'checking' | 'cash';
    balance: number;
  }) => {
    const newAcc: AccountItem = {
      id: `acc-${Date.now()}`,
      name: acc.name,
      institution: acc.institution,
      mask: acc.mask,
      type: acc.type,
      balance: acc.balance,
      limitOrTarget: acc.type === 'credit' ? 10000 : undefined,
      lastSynced: 'Just now',
      icon: acc.type === 'credit' ? 'credit_card' : acc.type === 'cash' ? 'payments' : 'account_balance',
      accentClass:
        acc.type === 'credit'
          ? 'bg-secondary-fixed text-secondary'
          : 'bg-surface-container text-primary',
    };
    setAccounts((prev) => [...prev, newAcc]);
    showToast(`${acc.name} linked`);
  };

  const handleResetDemoData = () => {
    setTransactions(INITIAL_TRANSACTIONS);
    setDailyCap(120);
    setAccounts(INITIAL_ACCOUNTS);
    showToast('Sample data restored');
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenLogCash={() => setIsLogCashOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-18 md:pt-22 pb-22 md:pb-12">
        {activeTab === 'today' && (
          <TodayView
            todayTransactions={todayTransactions}
            dailyCap={dailyCap}
            isSyncing={isSyncing}
            lastSyncLabel={lastSyncLabel}
            onSync={handleSync}
            onOpenLogCash={() => setIsLogCashOpen(true)}
            onOpenDailyCap={() => setIsDailyCapOpen(true)}
            onOpenNeighborhood={() => setIsNeighborhoodOpen(true)}
            onSelectTransaction={setSelectedTransaction}
            onViewAllTransactions={() => setActiveTab('details')}
          />
        )}

        {activeTab === 'accounts' && (
          <AccountsView
            accounts={accounts}
            todayTransactions={todayTransactions}
            isSyncing={isSyncing}
            lastSyncLabel={lastSyncLabel}
            onSync={handleSync}
            onOpenAddAccount={() => setIsAddAccountOpen(true)}
            onFilterAccountInDetails={(accountId) => {
              setDetailsAccountFilter(accountId);
              setActiveTab('details');
            }}
          />
        )}

        {activeTab === 'details' && (
          <DetailsView
            transactions={transactions}
            accounts={accounts}
            initialAccountFilter={detailsAccountFilter}
            onClearInitialAccountFilter={() => setDetailsAccountFilter(null)}
            onSelectTransaction={setSelectedTransaction}
            onOpenLogCash={() => setIsLogCashOpen(true)}
          />
        )}

        {activeTab === 'insights' && (
          <InsightsView
            transactions={transactions}
            dailyCap={dailyCap}
            onOpenDailyCap={() => setIsDailyCapOpen(true)}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Modals & Bottom Sheets */}
      <LogCashModal
        isOpen={isLogCashOpen}
        accounts={accounts}
        onClose={() => setIsLogCashOpen(false)}
        onSubmit={handleAddCashTransaction}
      />

      <DailyCapModal
        isOpen={isDailyCapOpen}
        currentCap={dailyCap}
        onClose={() => setIsDailyCapOpen(false)}
        onSave={handleSaveDailyCap}
      />

      <TransactionDetailModal
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        onUpdateCategory={handleUpdateTransactionCategory}
        onDelete={handleDeleteTransaction}
      />

      <NeighborhoodModal
        isOpen={isNeighborhoodOpen}
        todayTransactions={todayTransactions}
        onClose={() => setIsNeighborhoodOpen(false)}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        dailyCap={dailyCap}
        onClose={() => setIsProfileOpen(false)}
        onOpenDailyCap={() => setIsDailyCapOpen(true)}
        onResetDemoData={handleResetDemoData}
      />

      <AddAccountModal
        isOpen={isAddAccountOpen}
        onClose={() => setIsAddAccountOpen(false)}
        onAddAccount={handleAddAccount}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-18 md:top-20 left-1/2 -translate-x-1/2 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-full shadow-lg text-[13px] font-medium flex items-center gap-2 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-inverse-primary text-[18px]">
            check
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
