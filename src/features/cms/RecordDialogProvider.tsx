import { useMemo, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import type { AppIdentity } from '../auth/identityStore';
import { BookingCreateDialog } from '../bookings/components/BookingCreateDialog';
import { BookingDetailsDialog } from '../bookings/components/BookingDetailsDialog';
import { ContactRecordDialog } from '../contacts/components/ContactRecordDialog';
import { DealCreateDialog } from '../deals/components/DealCreateDialog';
import { DealDetailsDialog } from '../deals/components/DealDetailsDialog';
import { baseRecordDialog, pushRecordDialog, RecordDialogContext, type RecordDialog } from './recordDialogs';

export function RecordDialogProvider({ currentUser, children }: { currentUser: AppIdentity; children: ReactNode }) {
  const { pathname, search } = useLocation();
  const [state, setState] = useState<{ pathname: string; stack: RecordDialog[] }>({ pathname, stack: [] });
  // Leaving the page closes everything that was opened from it.
  const stack = state.pathname === pathname ? state.stack : [];
  const controls = useMemo(() => {
    const change = (update: (current: RecordDialog[]) => RecordDialog[]) =>
      setState((current) => ({ pathname, stack: update(current.pathname === pathname ? current.stack : []) }));
    return {
      open: (dialog: RecordDialog) => change((current) => pushRecordDialog(current, dialog, baseRecordDialog(pathname, search))),
      close: () => change((current) => current.slice(0, -1)),
      replace: (dialog: RecordDialog) => change((current) => [...current.slice(0, -1), dialog]),
    };
  }, [pathname, search]);

  return <RecordDialogContext.Provider value={controls}>
    {children}
    {stack.map((dialog, index) => {
      const key = `${index}:${dialog.type}:${'id' in dialog ? dialog.id : ''}`;
      switch (dialog.type) {
        case 'booking': return <BookingDetailsDialog key={key} bookingId={dialog.id} currentUser={currentUser} onClose={controls.close} />;
        case 'deal': return <DealDetailsDialog key={key} dealId={dialog.id} currentUser={currentUser} onClose={controls.close} />;
        case 'customer': return <ContactRecordDialog key={key} kind="customers" id={dialog.id} currentUser={currentUser} onClose={controls.close} />;
        case 'collaborator': return <ContactRecordDialog key={key} kind="collaborators" id={dialog.id} currentUser={currentUser} onClose={controls.close} />;
        case 'createBooking': return <BookingCreateDialog key={key} initialCustomerId={dialog.customerId} onClose={controls.close}
          onCreated={(id) => controls.replace({ type: 'booking', id })} />;
        case 'createDeal': return <DealCreateDialog key={key} canCreateDirect={Boolean(currentUser?.dealCanCreateDirect)}
          initialBookingId={dialog.bookingId} initialCustomerId={dialog.customerId} onClose={controls.close}
          onCreated={(id) => controls.replace({ type: 'deal', id })} />;
      }
    })}
  </RecordDialogContext.Provider>;
}
