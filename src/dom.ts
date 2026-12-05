export function element<T extends HTMLElement>(id: string, type: { new(): T }): T {
  const node = document.getElementById(id);
  if (!(node instanceof type)) throw new Error(`Missing element: ${id}`);
  return node;
}
export const input = (id: string): HTMLInputElement => element(id, HTMLInputElement);
export const select = (id: string): HTMLSelectElement => element(id, HTMLSelectElement);
export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] ?? char));
}
export function options(values: readonly string[], all?: string): string {
  return (all ? `<option value="">${escapeHtml(all)}</option>` : '') + values.map(v => `<option>${escapeHtml(v)}</option>`).join('');
}
export function notice(message = '', error = false): void {
  const node = element('notice', HTMLDivElement); node.textContent = message;
  node.className = message ? `alert alert-${error ? 'danger' : 'success'}` : 'd-none';
}
export const messageOf = (error: unknown): string => error instanceof Error ? error.message : 'Something went wrong.';
