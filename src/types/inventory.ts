export enum StockStatus {
  OUT_OF_STOCK = 'OUT OF STOCK',
  REORDER_NOW = 'REORDER NOW',
  LOW_SOON = 'LOW SOON',
  OK = 'OK',
}

export type StatusFilter = 'ALL' | StockStatus;

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  stock: number;
  reorderLevel: number;
}

export interface StatusMeta {
  status: StockStatus;
  label: string;
  bgColor: string;
  textColor: string;
  shortDesc: string;
}
