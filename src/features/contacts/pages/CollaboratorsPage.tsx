import { isAffiliateOnlyRole, isAffiliateRole, UNASSIGNED_MANAGER, type CollaboratorSummary } from '@tinyhouse/contracts';
import { useMemo, useState } from 'react';
import { Typography } from '@mui/material';
import { Check, LockKeyhole } from 'lucide-react';
import { SearchSelect } from '../../../components/ui/forms/SearchSelect';
import { teamStatusLabel, useB2cManagersQuery, useUpdateTeamMember } from '../../affiliate/api/team';
import { TeamStatusBadge, TeamStatusDialog, type TeamStatusChange } from '../../affiliate/components/TeamStatus';
import type { AppIdentity } from '../../auth/identityStore';
import { useRolesQuery } from '../../roles/api';
import { useCommissionCollaboratorsQuery } from '../../commission-config/api';
import { useUsersPageQuery } from '../../users/api';
import { UserEditorDialog } from '../../users/components/UserEditorDialog';
import { ContactsPage } from '../components/ContactsPage';
import type { ContactSummary } from '../contact.types';

export function CollaboratorsPage({ currentUser }: { currentUser: AppIdentity }) {
  const rolesQuery = useRolesQuery();
  const commissionCollaboratorsQuery = useCommissionCollaboratorsQuery();
  const managers = useB2cManagersQuery(currentUser);
  const saveMember = useUpdateTeamMember();
  const [statusChange, setStatusChange] = useState<TeamStatusChange | null>(null);
  const [editorUserId, setEditorUserId] = useState<string | null>(null);
  const lookupUser = Boolean(editorUserId && editorUserId !== 'new');
  const usersQuery = useUsersPageQuery({
    page: 1,
    pageSize: 2,
    search: lookupUser ? editorUserId || '' : '',
    sort: 'createdAt',
    order: 'desc',
  }, lookupUser);
  const ctvRoles = useMemo(
    () => (rolesQuery.data || []).filter((role) => isAffiliateRole(role.code)),
    [rolesQuery.data],
  );
  const selectedUser = editorUserId && editorUserId !== 'new'
    ? (usersQuery.data?.items || []).find((user) => user.id === editorUserId)
    : undefined;

  const editCollaborator = (contact: ContactSummary) => {
    if (contact.userId) setEditorUserId(contact.userId);
  };

  // New collaborators pick their commission group; existing ones keep whatever role they already have.
  const createRoles = ctvRoles.filter((role) => isAffiliateOnlyRole(role.code));
  const showEditor = editorUserId === 'new' || Boolean(selectedUser);
  const collaboratorMeta = useMemo(() => Object.fromEntries(
    (commissionCollaboratorsQuery.data || []).map((item) => [
      item.id,
      {
        typeName: item.collaboratorTypeName,
        affiliateToken: item.affiliateToken,
      },
    ]),
  ), [commissionCollaboratorsQuery.data]);

  const managerChoices = (managers.data || []).map((manager) => ({
    id: manager.id, label: manager.name, hint: `Phụ trách ${manager.collaboratorCount} CTV`,
  }));
  const none = (text: string) => <Typography variant="body2" color="text.secondary">{text}</Typography>;
  const renderManager = ({ userId, account }: CollaboratorSummary) => {
    if (!userId || !account?.managed) return none(account?.managerName || '—');
    if (!managers.data) return none(account.managerName || (managers.isError ? 'Chưa tải được' : 'Đang tải…'));
    return <SearchSelect shrinkLabel label="Người phụ trách" people placeholder="Chưa phân công" value={account.managerId || ''}
      currentLabel={account.managerName || undefined} options={managerChoices} disabled={saveMember.isPending} sx={{ maxWidth: 340 }}
      onChange={(id) => saveMember.mutate({ id: userId, managerId: id || null })} />;
  };
  const team = {
    managerOptions: [{ id: UNASSIGNED_MANAGER, label: 'Chưa phân công' }, ...managerChoices],
    renderManager,
    renderStatus: ({ account }: CollaboratorSummary) => account ? <TeamStatusBadge status={account.status} /> : none('Chưa có tài khoản'),
    actions: ({ userId, name, account }: CollaboratorSummary) => {
      const active = teamStatusLabel(account?.status || '') === 'Hoạt động';
      return [{
        id: 'status', label: active ? 'Khóa tài khoản' : 'Kích hoạt tài khoản', icon: active ? <LockKeyhole /> : <Check />,
        hidden: !userId || !account?.managed, disabled: saveMember.isPending,
        onClick: () => { if (userId) setStatusChange({ id: userId, name, status: active ? 'Đã khóa' : 'Hoạt động' }); },
      }];
    },
  };

  return <>
    <ContactsPage
      team={team}
      kind="collaborators"
      currentUser={currentUser}
      allowArchive={false}
      collaboratorMeta={collaboratorMeta}
      onCreate={() => setEditorUserId('new')}
      onEdit={editCollaborator}
    />
    <TeamStatusDialog change={statusChange} loading={saveMember.isPending} onClose={() => setStatusChange(null)}
      onConfirm={({ id, status }) => saveMember.mutate({ id, status }, { onSuccess: () => setStatusChange(null) })} />
    {showEditor && <UserEditorDialog
      user={selectedUser}
      roles={selectedUser ? ctvRoles : createRoles}
      currentUserId={String(currentUser?.id || '')}
      lockRole={Boolean(selectedUser)}
      title={selectedUser ? 'Chỉnh sửa cộng tác viên' : 'Thêm cộng tác viên'}
      onClose={() => setEditorUserId(null)}
    />}
  </>;
}
