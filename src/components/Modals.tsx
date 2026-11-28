import React, { useEffect, useState } from 'react';
import { ASSETS, CATEGORIES } from '../data/initialData';
import { AccountItem, CategoryId, Transaction } from '../types/spendpulse';

/* 1. Quick Cash Entry Modal */
interface LogCashModalProps {
  isOpen: boolean;
  accounts: AccountItem[];
  onClose: () => void;
  onSubmit: (payload: {
    amount: number;
    merchant: string;
    category: CategoryId;
    location: string;
    neighborhood: string;
    accountId: string;
    note?: string;
  }) => void;
}

export const LogCashModal: React.FC<LogCashModalProps> = ({
  isOpen,
  accounts,
  onClose,
  onSubmit,
}) => {
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState<CategoryId>('food');
  const [location, setLocation] = useState('SOMA, Market St');
  const [accountId, setAccountId] = useState('cash-wallet');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setMerchant('');
      setCategory('food');
      setLocation('SOMA, Market St');
      setAccountId('cash-wallet');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0) {
      setError('Enter a valid amount greater than $0.00');
      return;
    }
    const trimmedMerchant = merchant.trim() || 'Cash Purchase';
    const neighborhood = location.includes(',')
      ? location.split(',')[0].trim()
      : location.trim() || 'San Francisco';

    onSubmit({
      amount: Math.round(parsed * 100) / 100,
      merchant: trimmedMerchant,
      category,
      location: location.trim() || 'San Francisco',
      neighborhood,
      accountId,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 md:p-6 shadow-xl space-y-4"
      >
        <div className="w-10 h-1 bg-outline-variant/50 rounded-full mx-auto sm:hidden" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">payments</span>
            <h2 className="font-display text-base font-bold text-on-surface">
              Quick Cash Entry
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cashAmountInput"
            className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
          >
            Amount
          </label>
          <div className="flex items-center bg-surface-container-low rounded-xl px-4 py-3">
            <span className="font-display text-xl font-semibold text-on-surface-variant mr-1.5">
              $
            </span>
            <input
              id="cashAmountInput"
              type="number"
              step="0.01"
              min="0.01"
              autoFocus
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              placeholder="0.00"
              className="w-full bg-transparent font-mono text-xl font-bold text-on-surface outline-none tabular-nums"
            />
          </div>
          {error && <p className="text-xs font-medium text-error">{error}</p>}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cashMerchantInput"
            className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
          >
            Merchant / Note
          </label>
          <input
            id="cashMerchantInput"
            type="text"
            value={merchant}
            onChange={(e) => setMerchant(e.target.value)}
            placeholder="e.g. Farmer's Market Peaches"
            className="w-full bg-surface-container-low rounded-xl px-4 py-3 text-sm text-on-surface outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant block">
            Category
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(CATEGORIES) as CategoryId[]).map((catId) => {
              const cat = CATEGORIES[catId];
              const active = category === catId;
              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => setCategory(catId)}
                  className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low text-on-surface-variant border-transparent hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px] shrink-0">
                    {cat.icon}
                  </span>
                  <span className="truncate">{cat.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="cashLocationInput"
              className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
            >
              Location
            </label>
            <input
              id="cashLocationInput"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-surface-container-low rounded-xl px-3.5 py-2.5 text-sm text-on-surface outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cashAccountSelect"
              className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
            >
              Account
            </label>
            <select
              id="cashAccountSelect"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full bg-surface-container-low rounded-xl px-3.5 py-2.5 text-sm text-on-surface outline-none cursor-pointer"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 bg-primary text-on-primary font-display text-sm rounded-xl font-semibold shadow-sm hover:bg-primary/90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">check_circle</span>
          <span>Add to Ledger</span>
        </button>
      </form>
    </div>
  );
};

/* 2. Set Daily Cap Modal */
interface DailyCapModalProps {
  isOpen: boolean;
  currentCap: number;
  onClose: () => void;
  onSave: (newCap: number) => void;
}

export const DailyCapModal: React.FC<DailyCapModalProps> = ({
  isOpen,
  currentCap,
  onClose,
  onSave,
}) => {
  const [capInput, setCapInput] = useState(currentCap.toString());

  useEffect(() => {
    if (isOpen) setCapInput(currentCap.toString());
  }, [isOpen, currentCap]);

  if (!isOpen) return null;

  const numericCap = Math.max(10, Math.min(2000, Number(capInput) || 120));

  return (
    <div
      className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 md:p-6 shadow-xl space-y-4">
        <div className="w-10 h-1 bg-outline-variant/50 rounded-full mx-auto sm:hidden" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">tune</span>
            <h2 className="font-display text-base font-bold text-on-surface">
              Set Daily Spend Cap
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="bg-surface-container-low rounded-xl p-4 flex items-center justify-between">
          <span className="text-xs font-medium text-on-surface-variant">Target daily limit</span>
          <div className="flex items-baseline gap-1">
            <span className="font-display text-lg font-semibold text-on-surface-variant">$</span>
            <input
              type="number"
              min={10}
              max={2000}
              step={5}
              value={capInput}
              onChange={(e) => setCapInput(e.target.value)}
              className="w-24 bg-transparent text-right font-mono text-2xl font-bold text-on-surface outline-none tabular-nums"
            />
          </div>
        </div>

        <input
          type="range"
          min={40}
          max={300}
          step={5}
          value={Math.min(300, Math.max(40, numericCap))}
          onChange={(e) => setCapInput(e.target.value)}
          className="w-full accent-primary cursor-pointer"
        />

        <div className="flex items-center gap-2 flex-wrap">
          {[80, 100, 120, 150, 200].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCapInput(preset.toString())}
              className={`px-3 py-1.5 rounded-full text-xs font-mono font-semibold transition-colors cursor-pointer ${
                numericCap === preset
                  ? 'bg-secondary text-on-secondary'
                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              ${preset}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            onSave(numericCap);
            onClose();
          }}
          className="w-full py-3.5 bg-primary text-on-primary font-display text-sm font-semibold rounded-xl shadow-sm hover:bg-primary/90 active:scale-[0.98] transition-all cursor-pointer"
        >
          Lock Daily Cap at ${numericCap.toFixed(2)}
        </button>
      </div>
    </div>
  );
};

/* 3. Transaction Detail Modal */
interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onUpdateCategory: (txId: string, category: CategoryId) => void;
  onDelete: (txId: string) => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  onClose,
  onUpdateCategory,
  onDelete,
}) => {
  if (!transaction) return null;

  const cat = CATEGORIES[transaction.category];

  return (
    <div
      className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 md:p-6 shadow-xl space-y-4">
        <div className="w-10 h-1 bg-outline-variant/50 rounded-full mx-auto sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${cat.tileBgClass} ${cat.tileTextClass}`}
            >
              <span className="material-symbols-outlined text-[24px]">{transaction.icon}</span>
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-on-surface">
                {transaction.merchant}
              </h2>
              <p className="text-xs text-on-surface-variant">
                {transaction.dateLabel} · {transaction.time}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="bg-surface-container-low rounded-xl p-4 flex items-center justify-between">
          <span className="text-xs font-medium text-on-surface-variant">Charged Amount</span>
          <span className="font-mono text-2xl font-bold text-on-surface tabular-nums">
            -${transaction.amount.toFixed(2)}
          </span>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between py-1.5 border-b border-outline-variant/20">
            <span className="text-on-surface-variant">Location</span>
            <span className="font-semibold text-on-surface">{transaction.location}</span>
          </div>
          <div className="flex items-center justify-between py-1.5 border-b border-outline-variant/20">
            <span className="text-on-surface-variant">Payment Method</span>
            <span className="font-semibold text-on-surface">{transaction.accountLabel}</span>
          </div>
          {transaction.note && (
            <div className="flex items-center justify-between py-1.5 border-b border-outline-variant/20">
              <span className="text-on-surface-variant">Note</span>
              <span className="font-medium text-on-surface">{transaction.note}</span>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant block">
            Reassign Category
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(Object.keys(CATEGORIES) as CategoryId[]).map((catId) => {
              const item = CATEGORIES[catId];
              const isCurrent = transaction.category === catId;
              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => onUpdateCategory(transaction.id, catId)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onDelete(transaction.id);
              onClose();
            }}
            className="flex-1 py-3 rounded-xl bg-error-container text-on-error-container text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Remove Entry
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

/* 4. Neighborhood Pulse Modal */
interface NeighborhoodModalProps {
  isOpen: boolean;
  todayTransactions: Transaction[];
  onClose: () => void;
}

export const NeighborhoodModal: React.FC<NeighborhoodModalProps> = ({
  isOpen,
  todayTransactions,
  onClose,
}) => {
  if (!isOpen) return null;

  const grouped = Array.from(
    todayTransactions.reduce((map, tx) => {
      const prev = map.get(tx.neighborhood) ?? { total: 0, count: 0 };
      map.set(tx.neighborhood, { total: prev.total + tx.amount, count: prev.count + 1 });
      return map;
    }, new Map<string, { total: number; count: number }>())
  ).sort((a, b) => b[1].total - a[1].total);

  return (
    <div
      className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 md:p-6 shadow-xl space-y-4">
        <div className="w-10 h-1 bg-outline-variant/50 rounded-full mx-auto sm:hidden" />

        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              Neighborhood Pulse
            </span>
            <h2 className="font-display text-base font-bold text-on-surface">
              San Francisco Activity Today
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="rounded-xl overflow-hidden h-36 bg-surface-container">
          <img
            src={ASSETS.sfMarketStreet}
            alt="Market Street San Francisco"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="divide-y divide-outline-variant/20">
          {grouped.map(([area, data]) => (
            <div key={area} className="py-2.5 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-on-surface">{area}</div>
                <div className="text-xs text-on-surface-variant">
                  {data.count} {data.count === 1 ? 'purchase' : 'purchases'} today
                </div>
              </div>
              <span className="font-mono text-sm font-bold text-on-surface tabular-nums">
                ${data.total.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 5. Profile & Settings Modal */
interface ProfileModalProps {
  isOpen: boolean;
  dailyCap: number;
  onClose: () => void;
  onOpenDailyCap: () => void;
  onResetDemoData: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  dailyCap,
  onClose,
  onOpenDailyCap,
  onResetDemoData,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 md:p-6 shadow-xl space-y-4">
        <div className="w-10 h-1 bg-outline-variant/50 rounded-full mx-auto sm:hidden" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={ASSETS.avatarSarah}
              alt="Sarah Jenkins"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover ring-2 ring-surface-container-highest"
            />
            <div>
              <h2 className="font-display text-base font-bold text-on-surface">
                Sarah Jenkins
              </h2>
              <p className="text-xs text-on-surface-variant">San Francisco, CA · Daily Cap Member</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="bg-surface-container-low rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-on-surface">Daily Cash Cap</div>
            <div className="text-[11px] text-on-surface-variant">
              Alerts trigger when exceeding daily limit
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenDailyCap();
            }}
            className="font-mono text-sm font-bold text-primary hover:underline cursor-pointer"
          >
            ${dailyCap.toFixed(2)}
          </button>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => {
              onResetDemoData();
              onClose();
            }}
            className="text-xs font-semibold text-on-surface-variant hover:text-error transition-colors cursor-pointer"
          >
            Reset sample data
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

/* 6. Add Account Modal */
interface AddAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddAccount: (acc: {
    name: string;
    institution: string;
    mask: string;
    type: 'credit' | 'checking' | 'cash';
    balance: number;
  }) => void;
}

export const AddAccountModal: React.FC<AddAccountModalProps> = ({
  isOpen,
  onClose,
  onAddAccount,
}) => {
  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [mask, setMask] = useState('');
  const [type, setType] = useState<'credit' | 'checking' | 'cash'>('checking');
  const [balance, setBalance] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddAccount({
      name: name.trim(),
      institution: institution.trim() || 'Connected Bank',
      mask: mask.trim() ? `*${mask.replace(/\D/g, '').slice(-4)}` : '*8801',
      type,
      balance: Math.max(0, parseFloat(balance) || 0),
    });
    setName('');
    setInstitution('');
    setMask('');
    setBalance('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 md:p-6 shadow-xl space-y-4"
      >
        <div className="w-10 h-1 bg-outline-variant/50 rounded-full mx-auto sm:hidden" />

        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-on-surface">
            Link Account or Card
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            required
            placeholder="Account name (e.g. Capital One Venture)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-surface-container-low rounded-xl px-3.5 py-2.5 text-sm text-on-surface outline-none"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              placeholder="Bank (e.g. Capital One)"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="w-full bg-surface-container-low rounded-xl px-3.5 py-2.5 text-sm text-on-surface outline-none"
            />
            <input
              type="text"
              maxLength={4}
              placeholder="Last 4 digits"
              value={mask}
              onChange={(e) => setMask(e.target.value)}
              className="w-full bg-surface-container-low rounded-xl px-3.5 py-2.5 text-sm text-on-surface outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'credit' | 'checking' | 'cash')}
              className="w-full bg-surface-container-low rounded-xl px-3.5 py-2.5 text-sm text-on-surface outline-none"
            >
              <option value="checking">Checking / Debit</option>
              <option value="credit">Credit Card</option>
              <option value="cash">Cash Wallet</option>
            </select>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="Current balance ($)"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="w-full bg-surface-container-low rounded-xl px-3.5 py-2.5 text-sm font-mono text-on-surface outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 bg-primary text-on-primary font-display text-sm font-semibold rounded-xl shadow-sm hover:bg-primary/90 transition-all cursor-pointer"
        >
          Connect Account
        </button>
      </form>
    </div>
  );
};
