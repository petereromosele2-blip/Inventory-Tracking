import { Minus, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { InventoryItem } from '../types/inventory';
import { getStockStatus } from '../utils/stock';
import { StatusBadge } from './StatusBadge';

interface InventoryListProps {
  items: InventoryItem[];
  totalItemCount: number;
  hasActiveFilters: boolean;
  onAdjustStock: (id: string, delta: number) => void;
  onEdit: (item: InventoryItem) => void;
  onDelete: (item: InventoryItem) => void;
  onClearFilters: () => void;
  onAddFirst: () => void;
  onRestoreSample: () => void;
}

export function InventoryList({
  items,
  totalItemCount,
  hasActiveFilters,
  onAdjustStock,
  onEdit,
  onDelete,
  onClearFilters,
  onAddFirst,
  onRestoreSample,
}: InventoryListProps) {
  if (totalItemCount === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white px-6 py-12 text-center">
        <h3 className="text-base font-bold text-zinc-900">No warehouse items yet</h3>
        <p className="mt-1.5 text-sm text-zinc-600 max-w-md mx-auto">
          Add your first stock item to track inventory levels, or restore the sample produce list.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onAddFirst}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#1565C0] text-sm font-semibold text-white hover:bg-[#0D47A1] transition-colors whitespace-nowrap"
          >
            Add First Item
          </button>
          <button
            type="button"
            onClick={onRestoreSample}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-300 bg-white text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Load Sample Data</span>
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0 && hasActiveFilters) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white px-6 py-12 text-center">
        <h3 className="text-base font-bold text-zinc-900">No matching items</h3>
        <p className="mt-1.5 text-sm text-zinc-600">
          Try a different search term or clear your status filter.
        </p>
        <div className="mt-5">
          <button
            type="button"
            onClick={onClearFilters}
            className="min-h-[44px] px-4 py-2 rounded-lg border border-zinc-300 bg-white text-sm font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors whitespace-nowrap"
          >
            Clear Filters
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Desktop / Tablet High-Density Table */}
      <div className="hidden md:block rounded-xl border border-zinc-200 bg-white overflow-hidden">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50/80 text-xs font-semibold text-zinc-600">
              <th scope="col" className="py-3.5 pl-5 pr-3">
                Item Name
              </th>
              <th scope="col" className="py-3.5 px-3">
                Unit
              </th>
              <th scope="col" className="py-3.5 px-3 text-right">
                Current Stock
              </th>
              <th scope="col" className="py-3.5 px-3 text-right">
                Reorder Level
              </th>
              <th scope="col" className="py-3.5 px-3">
                Status
              </th>
              <th scope="col" className="py-3.5 pl-3 pr-5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 text-sm">
            {items.map((item) => {
              const status = getStockStatus(item.stock, item.reorderLevel);
              return (
                <tr key={item.id} className="hover:bg-zinc-50/80 transition-colors">
                  <td className="py-3.5 pl-5 pr-3 font-semibold text-zinc-900">{item.name}</td>
                  <td className="py-3.5 px-3 text-zinc-600">{item.unit}</td>
                  <td className="py-3.5 px-3 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onAdjustStock(item.id, -1)}
                        disabled={item.stock === 0}
                        aria-label={`Decrease ${item.name} stock`}
                        className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 disabled:opacity-35 disabled:pointer-events-none transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono tabular-nums font-bold text-zinc-900 min-w-[3ch] text-right">
                        {item.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAdjustStock(item.id, 1)}
                        aria-label={`Increase ${item.name} stock`}
                        className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums font-medium text-zinc-700">
                    {item.reorderLevel}
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={status} />
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        aria-label={`Edit ${item.name}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 transition-colors whitespace-nowrap"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        aria-label={`Delete ${item.name}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 hover:border-red-200 transition-colors whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Touch-Friendly Card List */}
      <div className="md:hidden space-y-3">
        {items.map((item) => {
          const status = getStockStatus(item.stock, item.reorderLevel);
          return (
            <article
              key={item.id}
              className="rounded-xl border border-zinc-200 bg-white p-4 space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-zinc-900 truncate">{item.name}</h3>
                  <p className="text-xs text-zinc-600 mt-0.5">Unit: {item.unit}</p>
                </div>
                <StatusBadge status={status} compact />
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <div>
                  <span className="block text-xs text-zinc-500">Current Stock</span>
                  <div className="mt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAdjustStock(item.id, -1)}
                      disabled={item.stock === 0}
                      aria-label={`Decrease ${item.name} stock`}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-800 active:bg-zinc-100 disabled:opacity-35 disabled:pointer-events-none"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-mono tabular-nums text-xl font-bold text-zinc-900 min-w-[3ch] text-center">
                      {item.stock}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAdjustStock(item.id, 1)}
                      aria-label={`Increase ${item.name} stock`}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-800 active:bg-zinc-100"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <span className="block text-xs text-zinc-500">Reorder Level</span>
                  <span className="mt-1 inline-block font-mono tabular-nums text-lg font-semibold text-zinc-800">
                    {item.reorderLevel}
                  </span>
                  <span className="block text-xs text-zinc-500">{item.unit}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white text-sm font-semibold text-zinc-800 active:bg-zinc-100"
                >
                  <Pencil className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white text-sm font-semibold text-red-700 active:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
