export const resource = "supplies";
export const statuses: string[] = [];
export const seed = [
  {
    "id": 1,
    "name": "Coffee",
    "category": "Kitchen",
    "stock": {
      "quantity": 3,
      "unit": "pack",
      "minimum": 5
    }
  },
  {
    "id": 2,
    "name": "A4 paper",
    "category": "Stationery",
    "stock": {
      "quantity": 12,
      "unit": "pack",
      "minimum": 4
    }
  },
  {
    "id": 3,
    "name": "Water",
    "category": "Kitchen",
    "stock": {
      "quantity": 24,
      "unit": "bottle",
      "minimum": 10
    }
  }
];

const text = (value: unknown): boolean => typeof value === 'string' && value.trim().length > 0;
const number = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const date = (value: unknown): boolean => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
export function validate(data: Record<string, unknown>): string | undefined {
 const stock = data.stock;
 if (!text(data.name) || !['Kitchen','Stationery','Other'].includes(String(data.category)) || typeof stock !== 'object' || stock === null || !('quantity' in stock) || !('minimum' in stock) || !('unit' in stock) || !number(stock.quantity) || !number(stock.minimum) || !Number.isInteger(stock.quantity) || !Number.isInteger(stock.minimum) || !['piece','box','pack','bottle','bag'].includes(String(stock.unit))) return 'Enter valid supply details and non-negative whole quantities.';
}
