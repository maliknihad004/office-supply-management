export type Category = 'Kitchen' | 'Stationery' | 'Other';
export type Unit = 'piece' | 'box' | 'pack' | 'bottle' | 'bag';
export interface Stock { quantity: number; unit: Unit; minimum: number; }
export interface Supply { readonly id: number; name: string; category: Category; stock: Stock; notes?: string; }
export type SupplyInput = Omit<Supply, 'id'>;
export const categories: Category[] = ['Kitchen', 'Stationery', 'Other'];
export const units: Unit[] = ['piece','box','pack','bottle','bag'];
export function needsRestock(supply: Supply): boolean { return supply.stock.quantity < supply.stock.minimum; }
