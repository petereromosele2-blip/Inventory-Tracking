import { AlertTriangle, CheckCircle2, Clock, OctagonX } from 'lucide-react';
import { StockStatus } from '../types/inventory';
import { STATUS_META_MAP } from '../utils/stock';

interface StatusBadgeProps {
  status: StockStatus;
  compact?: boolean;
}

const STATUS_ICONS: Record<StockStatus, typeof OctagonX> = {
  [StockStatus.OUT_OF_STOCK]: OctagonX,
  [StockStatus.REORDER_NOW]: AlertTriangle,
  [StockStatus.LOW_SOON]: Clock,
  [StockStatus.OK]: CheckCircle2,
};

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const meta = STATUS_META_MAP[status];
  const Icon = STATUS_ICONS[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md font-semibold tracking-tight whitespace-nowrap shrink-0 ${
        compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs'
      }`}
      style={{
        backgroundColor: meta.bgColor,
        color: meta.textColor,
      }}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
