import { useEffect } from 'react';
import { InventoryItem } from '../types/inventory';

interface DeleteConfirmModalProps {
  item: InventoryItem | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({ item, onCancel, onConfirm }: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onCancel]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full sm:max-w-sm bg-white rounded-t-2xl sm:rounded-2xl border border-zinc-200 shadow-xl p-5">
        <h2 id="delete-modal-title" className="text-lg font-bold text-zinc-900">
          Delete {item.name}?
        </h2>
        <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
          This removes <span className="font-semibold text-zinc-800">{item.name}</span> ({item.stock}{' '}
          {item.unit}) from your warehouse stock list.
        </p>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-lg border border-zinc-300 bg-white text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#C62828] text-sm font-semibold text-white hover:bg-[#a91f1f] transition-colors whitespace-nowrap"
          >
            Delete Item
          </button>
        </div>
      </div>
    </div>
  );
}
