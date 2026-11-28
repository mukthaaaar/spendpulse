export type TabKey = 'today' | 'accounts' | 'details' | 'insights';

export type CategoryId =
  | 'food'
  | 'commute'
  | 'coffee'
  | 'groceries'
  | 'shopping'
  | 'other';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  icon: string;
  tileBgClass: string;
  tileTextClass: string;
  accentTextClass: string;
  barColor: string;
}

export interface Transaction {
  id: string;
  merchant: string;
  amount: number;
  category: CategoryId;
  location: string;
  neighborhood: string;
  accountId: string;
  accountLabel: string;
  time: string;
  dateISO: string; // YYYY-MM-DD
  dateLabel: string; // e.g. "Today · Oct 24"
  icon: string;
  note?: string;
  isCash?: boolean;
}

export interface AccountItem {
  id: string;
  name: string;
  institution: string;
  mask: string;
  type: 'credit' | 'checking' | 'cash';
  balance: number;
  limitOrTarget?: number;
  lastSynced: string;
  icon: string;
  accentClass: string;
}

export interface DailyHistoryPoint {
  dateISO: string;
  dayShort: string;
  dateLabel: string;
  spent: number;
  topMerchant: string;
}
