import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { InventoryItem } from '../types/inventory';
import { getStockStatus } from '../utils/stock';
import { StatusBadge } from './StatusBadge';

interface ItemFormModalProps {
  isOpen: boolean;
  editingItem: InventoryItem | null;
  onClose: () => void;
  onSave: (data: { name: string; unit: string; stock: number; reorderLevel: number }) => void;
}

const COMMON_UNITS = ['crates', 'boxes', 'sacks', 'pallets', 'cases', 'bags', 'kg', 'units'];

export function ItemFormModal({ isOpen, editingItem, onClose, onSave }: ItemFormModalProps) {
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [stockInput, setStockInput] = useState('0');
  const [reorderInput, setReorderInput] = useState('10');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setName(editingItem.name);
      setUnit(editingItem.unit);
      setStockInput(String(editingItem.stock));
      setReorderInput(String(editingItem.reorderLevel));
    } else {
      setName('');
      setUnit('');
      setStockInput('0');
      setReorderInput('10');
    }
    setError('');
  }, [isOpen, editingItem]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parseWholeNumber = (val: string): number | null => {
    const trimmed = val.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const num = Number(trimmed);
    if (!Number.isSafeInteger(num) || num < 0) return null;
    return num;
  };

  const parsedStock = parseWholeNumber(stockInput);
  const parsedReorder = parseWholeNumber(reorderInput);
  const previewStatus =
    parsedStock !== null && parsedReorder !== null
      ? getStockStatus(parsedStock, parsedReorder)
      : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedUnit = unit.trim();

    if (!trimmedName) {
      setError('Enter an item name.');
      return;
    }
    if (!trimmedUnit) {
      setError('Enter a unit (e.g., crates, boxes, sacks).');
      return;
    }
    if (parsedStock === null) {
      setError('Current stock must be a whole number (0 or more).');
      return;
    }
    if (parsedReorder === null) {
      setError('Reorder level must be a whole number (0 or more).');
      return;
    }

    onSave({
      name: trimmedName,
      unit: trimmedUnit,
      stock: parsedStock,
      reorderLevel: parsedReorder,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-zinc-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200">
          <h2 id="item-modal-title" className="text-lg font-bold text-zinc-900">
            {editingItem ? 'Edit Stock Item' : 'Add Stock Item'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="item-name" className="block text-sm font-semibold text-zinc-800 mb-1.5">
              Item Name
            </label>
            <input
              id="item-name"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Carrots"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#1565C0] focus:border-[#1565C0]"
            />
          </div>

          <div>
            <label htmlFor="item-unit" className="block text-sm font-semibold text-zinc-800 mb-1.5">
              Unit
            </label>
            <input
              id="item-unit"
              type="text"
              list="warehouse-units"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="e.g. crates, boxes, sacks"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#1565C0] focus:border-[#1565C0]"
            />
            <datalist id="warehouse-units">
              {COMMON_UNITS.map((u) => (
                <option key={u} value={u} />
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="item-stock" className="block text-sm font-semibold text-zinc-800 mb-1.5">
                Current Stock
              </label>
              <input
                id="item-stock"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                value={stockInput}
                onChange={(e) => setStockInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-zinc-300 bg-white font-mono tabular-nums text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0] focus:border-[#1565C0]"
              />
            </div>

            <div>
              <label htmlFor="item-reorder" className="block text-sm font-semibold text-zinc-800 mb-1.5">
                Reorder Level
              </label>
              <input
                id="item-reorder"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                value={reorderInput}
                onChange={(e) => setReorderInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-zinc-300 bg-white font-mono tabular-nums text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#1565C0] focus:border-[#1565C0]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5">
            <span className="text-xs font-medium text-zinc-600">Resulting Status</span>
            {previewStatus ? (
              <StatusBadge status={previewStatus} compact />
            ) : (
              <span className="text-xs text-zinc-500">Enter whole numbers</span>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-zinc-300 bg-white text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-lg bg-[#1565C0] text-sm font-semibold text-white hover:bg-[#0D47A1] transition-colors whitespace-nowrap"
            >
              {editingItem ? 'Save Changes' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
