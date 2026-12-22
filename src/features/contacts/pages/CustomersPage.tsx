import type { AppIdentity } from '../../auth/identityStore';
import { isCmsAdministrator } from '../../cms/navigation';
import { ContactsPage } from '../components/ContactsPage';

export function CustomersPage({ currentUser }: { currentUser: AppIdentity }) {
  return <ContactsPage
    kind="customers"
    canEdit={isCmsAdministrator(currentUser)}
    currentUser={currentUser}
  />;
}
