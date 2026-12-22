import { Button } from '@mui/material';
import { CmsDialog } from '../../../components/cms';
import { ErrorState } from '../../../components/ui/feedback/ErrorState';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import type { AppIdentity } from '../../auth/identityStore';
import { useContactQuery, type ContactKind } from '../api';
import { contactLabels } from '../contactPresentation';
import { ContactDetailsDialog } from './ContactDetailsDialog';

/** Loads a customer or collaborator by ID, wherever in the CMS it was opened from. */
export function ContactRecordDialog({ kind, id, currentUser, onClose }: {
  kind: ContactKind; id: string; currentUser: AppIdentity; onClose: () => void;
}) {
  const query = useContactQuery(kind, id);
  if (query.data) return <ContactDetailsDialog contact={query.data} onClose={onClose}
    canCreateBooking={currentUser?.bookingScope === 'all' && Boolean(currentUser?.bookingCanAssign)}
    canCreateDirectDeal={Boolean(currentUser?.dealCanCreate && currentUser?.dealCanCreateDirect)} />;
  return <CmsDialog title={`Hồ sơ ${contactLabels[kind].singular}`} onClose={onClose}>
    {query.isError ? <ErrorState title="Không mở được hồ sơ" description="Vui lòng thử lại."
      action={<Button variant="outlined" color="secondary" onClick={() => void query.refetch()}>Thử lại</Button>} />
      : <LoadingState label="Đang tải hồ sơ…" minHeight={240} />}
  </CmsDialog>;
}
