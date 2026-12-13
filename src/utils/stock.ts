import { InventoryItem, StatusMeta, StockStatus } from '../types/inventory';

const STORAGE_KEY = 'stock_traffic_light_items_v1';

export const SAMPLE_ITEMS: InventoryItem[] = [
  { id: 'item-tomatoes', name: 'Tomatoes', unit: 'crates', stock: 50, reorderLevel: 20 },
  { id: 'item-cucumbers', name: 'Cucumbers', unit: 'boxes', stock: 20, reorderLevel: 15 },
  { id: 'item-peppers', name: 'Peppers', unit: 'boxes', stock: 8, reorderLevel: 10 },
  { id: 'item-onions', name: 'Onions', unit: 'sacks', stock: 0, reorderLevel: 12 },
  { id: 'item-potatoes', name: 'Potatoes', unit: 'sacks', stock: 25, reorderLevel: 25 },
];

export const STATUS_META_MAP: Record<StockStatus, StatusMeta> = {
  [StockStatus.OUT_OF_STOCK]: {
    status: StockStatus.OUT_OF_STOCK,
    label: 'OUT OF STOCK',
    bgColor: '#6A1B9A',
    textColor: '#FFFFFF',
    shortDesc: '0 units remaining',
  },
  [StockStatus.REORDER_NOW]: {
    status: StockStatus.REORDER_NOW,
    label: 'REORDER NOW',
    bgColor: '#C62828',
    textColor: '#FFFFFF',
    shortDesc: 'At or below reorder level',
  },
  [StockStatus.LOW_SOON]: {
    status: StockStatus.LOW_SOON,
    label: 'LOW SOON',
    bgColor: '#FFB000',
    textColor: '#000000',
    shortDesc: 'Within 1.5x reorder level',
  },
  [StockStatus.OK]: {
    status: StockStatus.OK,
    label: 'OK',
    bgColor: '#1B7F3B',
    textColor: '#FFFFFF',
    shortDesc: 'Healthy stock level',
  },
};

/**
 * Evaluates item stock status strictly in order:
 * 1. stock === 0 -> OUT OF STOCK (#6A1B9A, white text)
 * 2. stock <= reorderLevel -> REORDER NOW (#C62828, white text)
 * 3. stock <= reorderLevel * 1.5 -> LOW SOON (#FFB000, black text)
 * 4. otherwise -> OK (#1B7F3B, white text)
 */
export function getStockStatus(stock: number, reorderLevel: number): StockStatus {
  if (stock === 0) {
    return StockStatus.OUT_OF_STOCK;
  }
  if (stock <= reorderLevel) {
    return StockStatus.REORDER_NOW;
  }
  if (stock <= reorderLevel * 1.5) {
    return StockStatus.LOW_SOON;
  }
  return StockStatus.OK;
}

export function getStatusMeta(stock: number, reorderLevel: number): StatusMeta {
  return STATUS_META_MAP[getStockStatus(stock, reorderLevel)];
}

export function loadInventory(): InventoryItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_ITEMS));
      return SAMPLE_ITEMS;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return SAMPLE_ITEMS;
    }
    return parsed
      .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
      .map((entry, idx) => ({
        id: typeof entry.id === 'string' && entry.id.trim() ? entry.id : `item-${Date.now()}-${idx}`,
        name: typeof entry.name === 'string' ? entry.name.trim() : 'Unnamed Item',
        unit: typeof entry.unit === 'string' ? entry.unit.trim() : 'units',
        stock: Number.isFinite(Number(entry.stock)) ? Math.max(0, Math.floor(Number(entry.stock))) : 0,
        reorderLevel: Number.isFinite(Number(entry.reorderLevel))
          ? Math.max(0, Math.floor(Number(entry.reorderLevel)))
          : 0,
      }));
  } catch {
    return SAMPLE_ITEMS;
  }
}

export function saveInventory(items: InventoryItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private-mode write errors gracefully
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function getReorderItems(items: InventoryItem[]): InventoryItem[] {
  return items.filter((item) => {
    const status = getStockStatus(item.stock, item.reorderLevel);
    return status === StockStatus.OUT_OF_STOCK || status === StockStatus.REORDER_NOW;
  });
}

export function downloadReorderCsv(items: InventoryItem[]): number {
  const reorderItems = getReorderItems(items);
  if (reorderItems.length === 0) {
    return 0;
  }

  const headers = ['Item Name', 'Unit', 'Current Stock', 'Reorder Level', 'Suggested Order Qty', 'Status'];
  const rows = reorderItems.map((item) => {
    const status = getStockStatus(item.stock, item.reorderLevel);
    const suggestedQty = Math.max(1, item.reorderLevel * 2 - item.stock);
    return [
      escapeCsvCell(item.name),
      escapeCsvCell(item.unit),
      escapeCsvCell(item.stock),
      escapeCsvCell(item.reorderLevel),
      escapeCsvCell(suggestedQty),
      escapeCsvCell(status),
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `warehouse-reorder-list-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return reorderItems.length;
}
