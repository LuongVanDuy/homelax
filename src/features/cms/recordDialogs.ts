import { createContext, useContext } from 'react';

export type RecordDialog =
  | { type: 'booking' | 'deal' | 'customer' | 'collaborator'; id: string }
  | { type: 'createBooking'; customerId?: string }
  | { type: 'createDeal'; bookingId?: string; customerId?: string };

export type RecordDialogControls = {
  /** Opens on top of whatever is showing; closing returns to it. */
  open: (dialog: RecordDialog) => void;
  close: () => void;
  /** Swaps the top dialog, e.g. a finished create form for the new record. */
  replace: (dialog: RecordDialog) => void;
};

const noop = () => undefined;
export const RecordDialogContext = createContext<RecordDialogControls>({ open: noop, close: noop, replace: noop });
export const useRecordDialogs = () => useContext(RecordDialogContext);

const same = (a: RecordDialog, b: RecordDialog) => 'id' in a && 'id' in b && a.type === b.type && a.id === b.id;

/** Reopening a record that is already underneath goes back to it instead of piling up copies. */
export function pushRecordDialog(stack: readonly RecordDialog[], next: RecordDialog, base?: RecordDialog | null): RecordDialog[] {
  if (base && same(base, next)) return [];
  const existing = stack.findIndex((item) => same(item, next));
  return existing >= 0 ? stack.slice(0, existing + 1) : [...stack, next];
}

const BASE_PARAMS = [['booking', '/cms/bookings', 'booking'], ['deal', '/cms/deals', 'deal'], ['customer', '/cms/customers', 'customer'], ['ctv', '/cms/ctv', 'collaborator']] as const;
/** The record a page itself opened through its URL sits under the whole stack. */
export function baseRecordDialog(pathname: string, search: string): RecordDialog | null {
  const params = new URLSearchParams(search);
  for (const [param, path, type] of BASE_PARAMS) {
    const id = pathname === path ? params.get(param) : null;
    if (id) return { type, id };
  }
  return null;
}
