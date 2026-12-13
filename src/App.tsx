import { useEffect, useMemo, useState } from 'react';
import { Download, Plus, Search, X } from 'lucide-react';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { InventoryList } from './components/InventoryList';
import { ItemFormModal } from './components/ItemFormModal';
import { SummaryCards } from './components/SummaryCards';
import { InventoryItem, StatusFilter, StockStatus } from './types/inventory';
import {
  SAMPLE_ITEMS,
  downloadReorderCsv,
  getReorderItems,
  getStockStatus,
  loadInventory,
  saveInventory,
} from './utils/stock';

const FILTER_OPTIONS: Array<{ key: StatusFilter; label: string }> = [
  { key: 'ALL', label: 'All' },
  { key: StockStatus.OUT_OF_STOCK, label: 'Out of Stock' },
  { key: StockStatus.REORDER_NOW, label: 'Reorder Now' },
  { key: StockStatus.LOW_SOON, label: 'Low Soon' },
  { key: StockStatus.OK, label: 'OK' },
];

export default function App() {
  const [items, setItems] = useState<InventoryItem[]>(() => loadInventory());
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<InventoryItem | null>(null);
  const [csvNotice, setCsvNotice] = useState<string | null>(null);

  useEffect(() => {
    saveInventory(items);
  }, [items]);

  useEffect(() => {
    if (!csvNotice) return;
    const timer = window.setTimeout(() => setCsvNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [csvNotice]);

  const counts = useMemo(() => {
    let outOfStock = 0;
    let reorderNow = 0;
    let lowSoon = 0;
    let ok = 0;

    for (const item of items) {
      const status = getStockStatus(item.stock, item.reorderLevel);
      if (status === StockStatus.OUT_OF_STOCK) outOfStock += 1;
      else if (status === StockStatus.REORDER_NOW) reorderNow += 1;
      else if (status === StockStatus.LOW_SOON) lowSoon += 1;
      else ok += 1;
    }

    return {
      total: items.length,
      outOfStock,
      reorderNow,
      lowSoon,
      ok,
    };
  }, [items]);

  const reorderCount = useMemo(() => getReorderItems(items).length, [items]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const status = getStockStatus(item.stock, item.reorderLevel);
      if (statusFilter !== 'ALL' && status !== statusFilter) {
        return false;
      }
      if (query) {
        return (
          item.name.toLowerCase().includes(query) ||
          item.unit.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [items, statusFilter, searchQuery]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleSaveItem = (data: {
    name: string;
    unit: string;
    stock: number;
    reorderLevel: number;
  }) => {
    if (editingItem) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? {
                ...item,
                name: data.name,
                unit: data.unit,
                stock: data.stock,
                reorderLevel: data.reorderLevel,
              }
            : item
        )
      );
    } else {
      const newItem: InventoryItem = {
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: data.name,
        unit: data.unit,
        stock: data.stock,
        reorderLevel: data.reorderLevel,
      };
      setItems((prev) => [newItem, ...prev]);
    }
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const handleAdjustStock = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, stock: Math.max(0, item.stock + delta) }
          : item
      )
    );
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    setItems((prev) => prev.filter((item) => item.id !== deletingItem.id));
    setDeletingItem(null);
  };

  const handleDownloadCsv = () => {
    const exportedCount = downloadReorderCsv(items);
    if (exportedCount === 0) {
      setCsvNotice('No items currently need reordering.');
    } else {
      setCsvNotice(
        `Downloaded CSV with ${exportedCount} ${exportedCount === 1 ? 'item' : 'items'} needing reorder.`
      );
    }
  };

  const handleRestoreSample = () => {
    setItems(SAMPLE_ITEMS);
    setStatusFilter('ALL');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-white text-zinc-800">
      <header className="border-b border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-zinc-900 whitespace-nowrap shrink-0">
            Stock Traffic Light
          </h1>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1565C0] text-sm font-semibold text-white hover:bg-[#0D47A1] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Add Item</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <SummaryCards
          counts={counts}
          activeFilter={statusFilter}
          onSelectFilter={setStatusFilter}
        />

        <section aria-label="Filter and export controls" className="space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div
              className="flex flex-wrap items-center gap-1.5 p-1 bg-zinc-100 rounded-xl"
              role="group"
              aria-label="Filter items by status"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = statusFilter === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setStatusFilter(option.key)}
                    aria-pressed={isActive}
                    className={`min-h-[40px] sm:min-h-[36px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search
                  className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name or unit..."
                  aria-label="Search inventory items"
                  className="w-full min-h-[44px] pl-9 pr-8 py-2 rounded-lg border border-zinc-300 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#1565C0] focus:border-[#1565C0]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleDownloadCsv}
                disabled={reorderCount === 0}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-zinc-300 bg-white text-sm font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Download CSV</span>
                <span className="font-mono tabular-nums text-xs text-zinc-600">
                  ({reorderCount})
                </span>
              </button>
            </div>
          </div>

          {csvNotice && (
            <div
              role="status"
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-zinc-700"
            >
              {csvNotice}
            </div>
          )}
        </section>

        <section aria-label="Warehouse stock items">
          <InventoryList
            items={filteredItems}
            totalItemCount={items.length}
            hasActiveFilters={statusFilter !== 'ALL' || searchQuery.trim().length > 0}
            onAdjustStock={handleAdjustStock}
            onEdit={handleOpenEdit}
            onDelete={setDeletingItem}
            onClearFilters={() => {
              setStatusFilter('ALL');
              setSearchQuery('');
            }}
            onAddFirst={handleOpenAdd}
            onRestoreSample={handleRestoreSample}
          />
        </section>
      </main>

      <ItemFormModal
        isOpen={isFormOpen}
        editingItem={editingItem}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
      />

      <DeleteConfirmModal
        item={deletingItem}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
