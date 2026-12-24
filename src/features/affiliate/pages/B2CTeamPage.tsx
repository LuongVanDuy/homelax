import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Avatar, Box, Button, Divider, InputAdornment, Stack, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { Check, LockKeyhole, Search, Users } from 'lucide-react';
import { b2cTeamPageSchema } from '@tinyhouse/contracts';
import type { z } from 'zod';
import { CmsActionsCell, CmsFilterBar, CmsFilterField, CmsListCard, CmsPageHeader, CmsRowActions, CmsTable, CmsTablePagination } from '../../../components/cms';
import { EmptyState } from '../../../components/ui/feedback/EmptyState';
import { ErrorState } from '../../../components/ui/feedback/ErrorState';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { ApiClient } from '../../../services/apiClient';
import { SearchSelect } from '../../../components/ui/forms/SearchSelect';
import { getIdentityScope, type AppIdentity } from '../../auth/identityStore';
import { teamStatusLabel, useB2cManagersQuery, useUpdateTeamMember } from '../api/team';
import { TeamStatusBadge, TeamStatusDialog, type TeamStatusChange } from '../components/TeamStatus';

type TeamMember = z.infer<typeof b2cTeamPageSchema>['items'][number];
const PAGE_SIZE = 20;
const fieldSx = { '& .MuiInputBase-root': { minHeight: 44 } };

function MemberName({ name }: { name: string }) {
  const label = name.trim() || 'Chưa có tên';
  return <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', minWidth: 0 }}>
    <Avatar aria-hidden="true" sx={{ width: 36, height: 36, flexShrink: 0, fontSize: 14, fontWeight: 700, bgcolor: 'action.selected', color: 'text.primary' }}>
      {label.charAt(0).toUpperCase()}
    </Avatar>
    <Typography variant="body2" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{label}</Typography>
  </Stack>;
}

function roleLabel(member: TeamMember) {
  return member.role === 'ctv_sale' ? 'CTV Sale' : member.role || member.roleCode || 'Chưa gán vai trò';
}

export function B2CTeamPage({ currentUser }: { currentUser: AppIdentity }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [changeStatus, setChangeStatus] = useState<TeamStatusChange | null>(null);
  const canAssign = currentUser?.roleCode !== 'b2c_admin';
  const scope = getIdentityScope(currentUser);
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const params = new URLSearchParams({ page: String(page + 1), pageSize: String(PAGE_SIZE), search: debouncedSearch });
  const team = useQuery({
    queryKey: ['b2c-team', scope, page, debouncedSearch],
    queryFn: async () => b2cTeamPageSchema.parse(await ApiClient.get(`/v2/b2c/team?${params}`, { bypassCache: true })),
  });
  const managers = useB2cManagersQuery(currentUser, canAssign);
  const save = useUpdateTeamMember();

  const renderManager = (member: TeamMember) => {
    if (member.roleCode === 'b2c_admin') return <Typography variant="body2" color="text.secondary">—</Typography>;
    if (!managers.data) return <Typography variant="body2" color="text.secondary">{managers.isError ? 'Chưa tải được' : 'Đang tải…'}</Typography>;
    return <SearchSelect shrinkLabel label="Người phụ trách" people placeholder="Chưa phân công" value={member.managerId ?? ''} currentLabel="Người phụ trách không hoạt động"
      options={managers.data.map(manager => ({ id: manager.id, label: manager.name }))} disabled={save.isPending} sx={{ maxWidth: 340 }}
      onChange={id => save.mutate({ id: member.id, managerId: id || null })} />;
  };

  const renderActions = (member: TeamMember) => {
    const active = teamStatusLabel(member.status) === 'Hoạt động';
    return <CmsRowActions disabled={save.isPending} actions={[{
      id: 'status', label: active ? 'Khóa tài khoản' : 'Kích hoạt tài khoản', icon: active ? <LockKeyhole /> : <Check />,
      onClick: () => setChangeStatus({ id: member.id, name: member.name, status: active ? 'Đã khóa' : 'Hoạt động' }),
    }]} />;
  };

  const members = team.data?.items ?? [];
  return <Stack spacing={2}>
    <CmsPageHeader title="Đội ngũ CTV" description="Tài khoản CTV và người B2C phụ trách." />
    <CmsListCard>
      <CmsFilterBar sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <CmsFilterField label="Tìm tài khoản" placeholder="Nhập tên tài khoản" value={search}
          onChange={event => { setSearch(event.target.value); setPage(0); }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search size={18} aria-hidden="true" /></InputAdornment> } }}
          sx={{ ...fieldSx, maxWidth: { sm: 420 } }} />
      </CmsFilterBar>
      {canAssign && managers.isError && <ErrorState title="Không tải được danh sách người phụ trách"
        action={<Button onClick={() => void managers.refetch()}>Thử lại</Button>} />}
      {team.isPending ? <LoadingState label="Đang tải tài khoản…" minHeight={240} /> : team.isError ? <ErrorState
        title="Không tải được đội ngũ CTV" action={<Button onClick={() => void team.refetch()}>Thử lại</Button>} />
        : members.length === 0 ? <EmptyState icon={<Users size={32} />}
          title={debouncedSearch ? 'Không tìm thấy tài khoản' : 'Chưa có tài khoản trong phạm vi quản lý'} /> : <>
          <Box sx={{ display: { xs: 'none', xl: 'block' } }}>
            <CmsTable aria-label="Đội ngũ CTV" sx={{ tableLayout: 'fixed' }}>
              <TableHead><TableRow>
                <TableCell>Tài khoản</TableCell>
                <TableCell sx={{ width: '21%' }}>Vai trò</TableCell>
                {canAssign && <TableCell sx={{ width: '30%' }}>Người phụ trách</TableCell>}
                <TableCell sx={{ width: 128 }}>Trạng thái</TableCell>
                <CmsActionsCell sx={{ width: 96 }}>Thao tác</CmsActionsCell>
              </TableRow></TableHead>
              <TableBody>{members.map(member => <TableRow key={member.id} hover>
                <TableCell><MemberName name={member.name} /></TableCell>
                <TableCell sx={{ overflowWrap: 'anywhere' }}>{roleLabel(member)}</TableCell>
                {canAssign && <TableCell>{renderManager(member)}</TableCell>}
                <TableCell><TeamStatusBadge status={member.status} /></TableCell>
                <CmsActionsCell>{renderActions(member)}</CmsActionsCell>
              </TableRow>)}</TableBody>
            </CmsTable>
          </Box>
          <Stack divider={<Divider />} sx={{ display: { xs: 'flex', xl: 'none' } }}>
            {members.map(member => <Box key={member.id} sx={{ px: 2, py: 1.75 }}>
              <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <MemberName name={member.name} />
                {renderActions(member)}
              </Stack>
              <Stack direction="row" useFlexGap spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', mt: 0.75 }}>
                <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{roleLabel(member)}</Typography>
                <TeamStatusBadge status={member.status} />
              </Stack>
              {canAssign && member.roleCode !== 'b2c_admin' && <Box sx={{ mt: 1.5 }}>{renderManager(member)}</Box>}
            </Box>)}
          </Stack>
        </>}
      {!!team.data?.pagination.total && <CmsTablePagination count={team.data.pagination.total} page={page}
        rowsPerPage={PAGE_SIZE} rowsPerPageOptions={[]} onPageChange={(_, next) => setPage(next)} />}
    </CmsListCard>
    <TeamStatusDialog change={changeStatus} loading={save.isPending} onClose={() => setChangeStatus(null)}
      onConfirm={({ id, status }) => save.mutate({ id, status }, { onSuccess: () => setChangeStatus(null) })} />
  </Stack>;
}
