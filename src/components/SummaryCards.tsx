import { StatusFilter, StockStatus } from '../types/inventory';

interface StatusCounts {
  total: number;
  outOfStock: number;
  reorderNow: number;
  lowSoon: number;
  ok: number;
}

interface SummaryCardsProps {
  counts: StatusCounts;
  activeFilter: StatusFilter;
  onSelectFilter: (filter: StatusFilter) => void;
}

export function SummaryCards({ counts, activeFilter, onSelectFilter }: SummaryCardsProps) {
  const cards: Array<{
    key: StatusFilter;
    label: string;
    value: number;
    hint: string;
    spanMobile?: boolean;
  }> = [
    {
      key: 'ALL',
      label: 'Total Items',
      value: counts.total,
      hint: 'Tracked SKUs',
      spanMobile: true,
    },
    {
      key: StockStatus.OUT_OF_STOCK,
      label: 'Out of Stock',
      value: counts.outOfStock,
      hint: '0 units left',
    },
    {
      key: StockStatus.REORDER_NOW,
      label: 'Reorder Now',
      value: counts.reorderNow,
      hint: 'At or below level',
    },
    {
      key: StockStatus.LOW_SOON,
      label: 'Low Soon',
      value: counts.lowSoon,
      hint: 'Within 1.5x level',
    },
    {
      key: StockStatus.OK,
      label: 'OK',
      value: counts.ok,
      hint: 'Healthy stock',
    },
  ];

  return (
    <section aria-label="Inventory summary counts">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {cards.map((card) => {
          const isActive = activeFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => onSelectFilter(card.key)}
              aria-pressed={isActive}
              className={`group text-left rounded-xl p-4 sm:p-5 text-white transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1565C0] active:scale-[0.98] ${
                card.spanMobile ? 'col-span-2 sm:col-span-1' : ''
              } ${isActive ? 'ring-2 ring-zinc-900 ring-offset-2' : 'hover:-translate-y-0.5'}`}
              style={{ backgroundColor: '#1565C0' }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-blue-100 whitespace-nowrap">
                  {card.label}
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span className="font-mono tabular-nums text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  {card.value}
                </span>
                <span className="text-xs text-blue-100/90 whitespace-nowrap">
                  {card.hint}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
