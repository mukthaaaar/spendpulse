import React, { useMemo, useState } from 'react';
import { CATEGORIES, TODAY_ISO, WEEKLY_BASELINE_HISTORY } from '../data/initialData';
import { CategoryId, DailyHistoryPoint, Transaction } from '../types/spendpulse';

interface InsightsViewProps {
  transactions: Transaction[];
  dailyCap: number;
  onOpenDailyCap: () => void;
}

export const InsightsView: React.FC<InsightsViewProps> = ({
  transactions,
  dailyCap,
  onOpenDailyCap,
}) => {
  const [selectedDayISO, setSelectedDayISO] = useState<string>(TODAY_ISO);

  const todayTotal = useMemo(
    () =>
      transactions
        .filter((tx) => tx.dateISO === TODAY_ISO)
        .reduce((sum, tx) => sum + tx.amount, 0),
    [transactions]
  );

  const todayTopMerchant = useMemo(() => {
    const todayTx = transactions.filter((tx) => tx.dateISO === TODAY_ISO);
    if (todayTx.length === 0) return 'None yet';
    return todayTx.reduce((best, curr) => (curr.amount > best.amount ? curr : best)).merchant;
  }, [transactions]);

  const weekSeries: DailyHistoryPoint[] = useMemo(() => {
    return [
      ...WEEKLY_BASELINE_HISTORY,
      {
        dateISO: TODAY_ISO,
        dayShort: 'Thu',
        dateLabel: 'Oct 24',
        spent: todayTotal,
        topMerchant: todayTopMerchant,
      },
    ];
  }, [todayTotal, todayTopMerchant]);

  const maxChartVal = useMemo(() => {
    const highest = Math.max(dailyCap * 1.15, ...weekSeries.map((d) => d.spent));
    return Math.ceil(highest / 20) * 20;
  }, [weekSeries, dailyCap]);

  const weekTotal = useMemo(
    () => weekSeries.reduce((acc, d) => acc + d.spent, 0),
    [weekSeries]
  );

  const daysUnderCap = useMemo(
    () => weekSeries.filter((d) => d.spent <= dailyCap).length,
    [weekSeries, dailyCap]
  );

  const selectedDay =
    weekSeries.find((d) => d.dateISO === selectedDayISO) ?? weekSeries[weekSeries.length - 1];

  const categoryBreakdown = useMemo(() => {
    const map = new Map<CategoryId, { amount: number; count: number }>();
    transactions.forEach((tx) => {
      const prev = map.get(tx.category) ?? { amount: 0, count: 0 };
      map.set(tx.category, { amount: prev.amount + tx.amount, count: prev.count + 1 });
    });
    const grandTotal = transactions.reduce((s, t) => s + t.amount, 0);
    return Array.from(map.entries())
      .map(([catId, data]) => ({
        meta: CATEGORIES[catId],
        amount: data.amount,
        count: data.count,
        pct: grandTotal > 0 ? Math.round((data.amount / grandTotal) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [transactions]);

  const neighborhoodBreakdown = useMemo(() => {
    const map = new Map<string, { amount: number; count: number }>();
    transactions.forEach((tx) => {
      const prev = map.get(tx.neighborhood) ?? { amount: 0, count: 0 };
      map.set(tx.neighborhood, { amount: prev.amount + tx.amount, count: prev.count + 1 });
    });
    return Array.from(map.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.amount - a.amount);
  }, [transactions]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          <h1 className="font-display text-xl md:text-2xl font-semibold text-on-surface tracking-tight">
            Spending Insights
          </h1>
          <p className="text-[13px] text-on-surface-variant mt-0.5">
            7-day pacing against your ${dailyCap.toFixed(0)} daily cap
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenDailyCap}
          className="flex items-center gap-1.5 bg-surface-container text-on-surface text-[13px] font-medium px-3.5 py-2.5 min-h-[44px] rounded-full hover:bg-surface-container-high active:scale-95 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px] text-secondary">tune</span>
          <span>Adjust Cap (${dailyCap.toFixed(0)})</span>
        </button>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-xs border border-outline-variant/15">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
            7-Day Total
          </span>
          <div className="font-display text-2xl font-bold text-on-surface mt-1 tabular-nums">
            ${weekTotal.toFixed(2)}
          </div>
          <span className="text-xs text-on-surface-variant mt-1 block">
            Avg ${(weekTotal / 7).toFixed(2)} / day
          </span>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-xs border border-outline-variant/15">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
            Cap Discipline
          </span>
          <div className="font-display text-2xl font-bold text-primary mt-1 tabular-nums">
            {daysUnderCap} of 7 days
          </div>
          <span className="text-xs text-on-surface-variant mt-1 block">
            Under ${dailyCap.toFixed(0)} daily limit
          </span>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-xs border border-outline-variant/15">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
            Top Neighborhood
          </span>
          <div className="font-display text-2xl font-bold text-on-surface mt-1 truncate">
            {neighborhoodBreakdown[0]?.name ?? 'SOMA'}
          </div>
          <span className="text-xs text-on-surface-variant mt-1 block tabular-nums">
            ${(neighborhoodBreakdown[0]?.amount ?? 0).toFixed(2)} across{' '}
            {neighborhoodBreakdown[0]?.count ?? 0} visits
          </span>
        </div>
      </div>

      {/* Main 2-column Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 7-Day Cash Flow Bar Chart */}
        <section className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-4 md:p-5 shadow-xs border border-outline-variant/15 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-on-surface">
                7-Day Daily Cash Flow
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Tap any day to inspect spend & top merchant
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono text-sm font-bold text-on-surface tabular-nums">
                ${selectedDay.spent.toFixed(2)}
              </span>
              <span className="block text-[11px] text-on-surface-variant">
                {selectedDay.dateLabel} · {selectedDay.topMerchant}
              </span>
            </div>
          </div>

          {/* Chart Canvas */}
          <div className="relative pt-4 pb-1">
            {/* Cap threshold line */}
            <div
              className="absolute left-0 right-0 border-t border-dashed border-secondary/60 pointer-events-none flex justify-end"
              style={{
                bottom: `${Math.min(92, (dailyCap / maxChartVal) * 160 + 28)}px`,
              }}
            >
              <span className="text-[10px] font-mono font-semibold text-secondary bg-surface-container-lowest px-1.5 -mt-2.5 rounded">
                Cap ${dailyCap.toFixed(0)}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
              {weekSeries.map((day) => {
                const heightPct = Math.max(6, Math.round((day.spent / maxChartVal) * 100));
                const isOver = day.spent > dailyCap;
                const isSelected = day.dateISO === selectedDay.dateISO;

                return (
                  <button
                    key={day.dateISO}
                    type="button"
                    onClick={() => setSelectedDayISO(day.dateISO)}
                    className="flex flex-col items-center justify-end h-full gap-1.5 group cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded-lg"
                  >
                    <span className="text-[10px] font-mono font-semibold text-on-surface-variant tabular-nums opacity-80 group-hover:opacity-100">
                      ${Math.round(day.spent)}
                    </span>
                    <div className="w-full max-w-[34px] flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-lg transition-all duration-300 ${
                          isOver
                            ? 'bg-tertiary-container'
                            : isSelected
                            ? 'bg-primary'
                            : 'bg-primary-container/65 group-hover:bg-primary/85'
                        } ${isSelected ? 'ring-2 ring-primary/25' : ''}`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        isSelected ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {day.dayShort}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Category Share Breakdown */}
        <section className="lg:col-span-5 bg-surface-container-lowest rounded-2xl p-4 md:p-5 shadow-xs border border-outline-variant/15 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-on-surface">
              Category Share (Recorded)
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Distribution across {transactions.length} transactions
            </p>
          </div>

          <div className="space-y-3">
            {categoryBreakdown.map(({ meta, amount, count, pct }) => (
              <div key={meta.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${meta.tileBgClass} ${meta.tileTextClass}`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {meta.icon}
                      </span>
                    </span>
                    <span className="font-semibold text-on-surface truncate">
                      {meta.label}
                    </span>
                    <span className="text-on-surface-variant">({count})</span>
                  </div>
                  <div className="font-mono font-semibold text-on-surface tabular-nums shrink-0">
                    ${amount.toFixed(2)}{' '}
                    <span className="text-on-surface-variant font-normal">({pct}%)</span>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-container-low overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: meta.barColor }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
