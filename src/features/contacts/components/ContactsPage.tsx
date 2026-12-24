import { CmsFilterField, CmsActionsCell, CmsRowActions, CmsPageHeader, CmsListCard, CmsFilterBar, CmsTable as Table, CmsTablePagination as TablePagination, type CmsRowAction } from '../../../components/cms';

import { useState, type ReactNode } from 'react';
import { Box, Button, Divider, InputAdornment, LinearProgress, MenuItem, Stack, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Archive, ArchiveRestore, Eye, Pencil, Plus, Search, Users } from 'lucide-react';
import { ConfirmDialog } from '../../../components/ui/dialogs/ConfirmDialog';
import { EmptyState } from '../../../components/ui/feedback/EmptyState';
import { SearchSelect, type SearchSelectOption } from '../../../components/ui/forms/SearchSelect';
import { ErrorState } from '../../../components/ui/feedback/ErrorState';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import { toast } from '../../../lib/toast';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useCmsPageBounds } from '../../cms/useCmsPageBounds';
import { useCmsRecordDialog } from '../../cms/useCmsRecordDialog';
import { useContactArchiveMutation, useContactsPageQuery, type ContactKind } from '../api';
import { contactErrorMessage, contactLabels } from '../contactPresentation';
import { customerSourceLabel } from '../customerSource';
import type { CollaboratorSummary } from '@tinyhouse/contracts';
import type { ContactSummary } from '../contact.types';
import type { AppIdentity } from '../../auth/identityStore';
import { ContactRecordDialog } from './ContactRecordDialog';
import { ContactEditorDialog } from './ContactEditorDialog';

export type CollaboratorTeam = {
  managerOptions: SearchSelectOption[];
  renderManager: (contact: CollaboratorSummary) => ReactNode;
  renderStatus: (contact: CollaboratorSummary) => ReactNode;
  actions: (contact: CollaboratorSummary) => CmsRowAction[];
};

const isCollaborator = (contact: ContactSummary): contact is CollaboratorSummary => 'account' in contact;
const stop = { onClick: (event: { stopPropagation: () => void }) => event.stopPropagation(), onKeyDown: (event: { stopPropagation: () => void }) => event.stopPropagation() };

function sourceLabel(contact: ContactSummary) {
  if (!('sourceType' in contact)) return '-';
  return customerSourceLabel(contact.sourceType, contact.sourceChannel) || 'Chưa ghi nhận';
}

export function ContactsPage({
  kind,
  currentUser,
  onCreate,
  onEdit,
  allowArchive: archiveAllowed = true,
  canEdit = true,
  collaboratorMeta = {},
  team,
}: {
  kind: ContactKind;
  currentUser: AppIdentity;
  onCreate?: () => void;
  onEdit?: (contact: ContactSummary) => void;
  allowArchive?: boolean;
  /** False for staff who only look customers up; new callers are added while booking. */
  canEdit?: boolean;
  collaboratorMeta?: Record<string, { typeName: string; affiliateToken: string | null }>;
  /** Who looks after each CTV and the state of their account. */
  team?: CollaboratorTeam;
}) {
  const allowArchive = archiveAllowed && canEdit;
  const detailParam = kind === 'customers' ? 'customer' : 'ctv';
  const { selectedId, openDetails, close: closeDetails } = useCmsRecordDialog(detailParam, []);
  const archiveMutation = useContactArchiveMutation(kind);
  const labels = contactLabels[kind];
  const [statusFilter, setStatusFilter] = useState<'' | 'active' | 'archived'>('active');
  const [search, setSearch] = useState('');
  const [managerId, setManagerId] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [editor, setEditor] = useState<{ contact?: ContactSummary } | null>(null);
  
  const [archiveAction, setArchiveAction] = useState<{ contact: ContactSummary; archive: boolean } | null>(null);
  const debouncedSearch = useDebouncedValue(search, 350);

  const query = useContactsPageQuery(kind, {
    page: page + 1,
    pageSize: rowsPerPage,
    search: debouncedSearch,
    archived: statusFilter || 'all',
    ...(team ? { managerId } : {}),
    sort: 'createdAt',
    order: 'desc',
  });

  const contacts: ContactSummary[] = (query.data?.items || []) as ContactSummary[];
  const totalContacts = query.data?.pagination.total || 0;
  const { correcting, canShowPagination } = useCmsPageBounds(page, rowsPerPage, query, setPage);
  const openCreate = () => onCreate ? onCreate() : setEditor({});
  const openEdit = (contact: ContactSummary) => onEdit ? onEdit(contact) : setEditor({ contact });

  const renderActions = (contact: ContactSummary) => <CmsRowActions disabled={archiveMutation.isPending} actions={[
 {id:'view',label:'Xem hồ sơ',icon:<Eye />,onClick:()=>openDetails(contact.id)},
 {id:'edit',label:kind==='collaborators'?'Chỉnh sửa tài khoản':'Chỉnh sửa hồ sơ',icon:<Pencil />,hidden:!canEdit||Boolean(contact.archivedAt),onClick:()=>openEdit(contact)},
 ...(team && isCollaborator(contact) && !contact.archivedAt ? team.actions(contact) : []),
 {id:'archive',label:contact.archivedAt?'Khôi phục hồ sơ':'Lưu trữ hồ sơ',icon:contact.archivedAt?<ArchiveRestore />:<Archive />,hidden:!allowArchive,onClick:()=>setArchiveAction({contact,archive:!contact.archivedAt})},
]} />;

  return <Stack spacing={3}>
    <CmsPageHeader title={labels.title} description={kind === 'customers' ? 'Quản lý hồ sơ, nguồn khách và lịch sử giao dịch.' : 'Hồ sơ cộng tác viên, người B2C phụ trách và trạng thái tài khoản.'} actions={canEdit && <><Button variant="contained" startIcon={<Plus size={18} />} onClick={openCreate}>{labels.create}</Button></>} />

    {query.isError && <ErrorState
      title={`Không tải được hồ sơ ${labels.singular}`}
      description={query.data ? 'Đang hiển thị dữ liệu lần tải trước.' : 'Vui lòng kiểm tra kết nối và thử lại.'}
      action={<Button color="inherit" onClick={() => void query.refetch()}>Thử lại</Button>}
    />}

    <CmsListCard variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
      <Box sx={{ height: 3 }}>{query.isFetching && <LinearProgress sx={{ height: 3 }} />}</Box>
      <CmsFilterBar>
        <CmsFilterField
          label={`Tìm ${labels.singular}`}
          placeholder="Họ tên, số điện thoại, email hoặc mã hồ sơ"
          value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(0); }}
          fullWidth
          slotProps={{
            inputLabel: { shrink: true },
            input: {
              startAdornment: <InputAdornment position="start"><Search size={18} /></InputAdornment>,
            },
          }}
        />
        {team && <SearchSelect shrinkLabel label="Người phụ trách" people placeholder="Tất cả" value={managerId} options={team.managerOptions}
          onChange={(id) => { setManagerId(id); setPage(0); }} />}
        <CmsFilterField select label="Trạng thái" value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value as '' | 'active' | 'archived');
            setPage(0);
          }}>
          <MenuItem value="">Tất cả</MenuItem>
          <MenuItem value="active">Đang hoạt động</MenuItem>
          <MenuItem value="archived">Lưu trữ</MenuItem>
        </CmsFilterField>
      </CmsFilterBar>

      {query.isPending || correcting ? <LoadingState label="Đang tải hồ sơ…" minHeight={260} /> :
        !query.data ? null :
        !contacts.length ? <EmptyState
          icon={<Users size={36} />}
          title={search || managerId ? 'Không tìm thấy hồ sơ' : statusFilter === 'archived' ? 'Chưa có hồ sơ lưu trữ' : `Chưa có ${labels.singular}`}
          action={search || managerId
            ? <Button onClick={() => { setSearch(''); setManagerId(''); setPage(0); }}>Xóa bộ lọc</Button>
            : statusFilter === 'archived' ? <Button onClick={() => { setStatusFilter(''); setPage(0); }}>Xem tất cả hồ sơ</Button>
            : canEdit ? <Button onClick={openCreate}>{labels.create}</Button> : undefined}
        /> : <>
          <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
            <Table aria-label={`Danh sách ${labels.singular}`}>
              <TableHead><TableRow>
                <TableCell>Họ tên</TableCell>
                <TableCell>Liên hệ</TableCell>
                {kind === 'customers' ? <>
                  <TableCell>Nguồn</TableCell>
                  <TableCell>Lịch xem</TableCell>
                  <TableCell>Giao dịch</TableCell>
                </> : <>
                  <TableCell>Loại CTV</TableCell>
                  {team && <TableCell sx={{ width: '28%' }}>Người phụ trách</TableCell>}
                  <TableCell>Tài khoản</TableCell>
                </>}
                <CmsActionsCell>Thao tác</CmsActionsCell>
              </TableRow></TableHead>
              <TableBody>{contacts.map((contact) => <TableRow
                key={contact.id}
                hover
                tabIndex={contact.archivedAt ? -1 : 0}
                role={contact.archivedAt ? undefined : 'button'}
                onClick={() => { if (!contact.archivedAt) openDetails(contact.id); }}
                onKeyDown={(event) => {
                  if (contact.archivedAt || !['Enter', ' '].includes(event.key)) return;
                  event.preventDefault();
                  openDetails(contact.id);
                }}
                sx={{ cursor: contact.archivedAt ? 'default' : 'pointer' }}
              >
                <TableCell>
                  <Typography variant="body2" title={contact.id} sx={{ fontWeight: 800 }}>{contact.name}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{contact.phone || '-'}</Typography>
                  <Typography variant="caption" color="text.secondary">{contact.email || '-'}</Typography>
                </TableCell>
                {kind === 'customers' && 'sourceType' in contact ? <>
                  <TableCell><Typography variant="body2">{sourceLabel(contact)}</Typography></TableCell>
                  <TableCell><Typography variant="body2" sx={{ fontWeight: 700 }}>{contact.bookingIds.length}</Typography></TableCell>
                  <TableCell><Typography variant="body2" sx={{ fontWeight: 700 }}>{contact.dealIds.length}</Typography></TableCell>
                </> : <>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {collaboratorMeta[contact.id]?.typeName || 'Chưa phân loại'}
                    </Typography>
                  </TableCell>
                  {team && isCollaborator(contact) && <TableCell {...stop} sx={{ cursor: 'default' }}>{team.renderManager(contact)}</TableCell>}
                  <TableCell>
                    {team && isCollaborator(contact) ? team.renderStatus(contact)
                      : <Typography variant="body2">{contact.userId ? 'Đã liên kết' : 'Chưa liên kết'}</Typography>}
                  </TableCell>
                </>}
                <CmsActionsCell>{renderActions(contact)}</CmsActionsCell>
              </TableRow>)}</TableBody>
            </Table>
          </TableContainer>

          <Stack divider={<Divider />} sx={{ display: { xs: 'flex', md: 'none' } }}>
            {contacts.map((contact) => <Box
              key={contact.id}
              role={contact.archivedAt ? undefined : 'button'}
              tabIndex={contact.archivedAt ? -1 : 0}
              onClick={() => { if (!contact.archivedAt) openDetails(contact.id); }}
              sx={{ p: 2, cursor: contact.archivedAt ? 'default' : 'pointer' }}
            >
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'start', gap: 1 }}>
                <Box>
                  <Typography sx={{ fontWeight: 800 }}>{contact.name}</Typography>
                  <Typography variant="body2">{contact.phone || '-'}</Typography>
                  {contact.email && <Typography variant="caption" color="text.secondary">{contact.email}</Typography>}
                </Box>
                {renderActions(contact)}
              </Stack>
              {kind === 'customers' && 'sourceType' in contact ? <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {sourceLabel(contact)} · {contact.bookingIds.length} lịch xem · {contact.dealIds.length} giao dịch
              </Typography> : team && isCollaborator(contact) ? <>
                <Stack direction="row" useFlexGap spacing={1} sx={{ mt: 0.75, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Typography variant="body2" color="text.secondary">{collaboratorMeta[contact.id]?.typeName || 'Chưa phân loại CTV'}</Typography>
                  {team.renderStatus(contact)}
                </Stack>
                <Box {...stop} sx={{ mt: 1.5 }}>{team.renderManager(contact)}</Box>
              </> : <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {collaboratorMeta[contact.id]?.typeName || 'Chưa phân loại CTV'} · {contact.userId ? 'Đã liên kết tài khoản' : 'Chưa liên kết tài khoản'}
              </Typography>}
            </Box>)}
          </Stack>
        </>}

      {canShowPagination && <TablePagination
        component="div"
        count={totalContacts}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[10, 25, 50]}
        labelRowsPerPage="Số dòng:"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
        onPageChange={(_, value) => setPage(value)}
        onRowsPerPageChange={(event) => { setRowsPerPage(Number(event.target.value)); setPage(0); }}
        sx={{ borderTop: 1, borderColor: 'divider' }}
      />}
    </CmsListCard>

    

    {selectedId && <ContactRecordDialog key={selectedId} kind={kind} id={selectedId} currentUser={currentUser} onClose={closeDetails} />}
    {editor && <ContactEditorDialog kind={kind} contact={editor.contact} onClose={() => setEditor(null)} />}

    {allowArchive && <ConfirmDialog
      open={Boolean(archiveAction)}
      title={archiveAction?.archive ? 'Lưu trữ hồ sơ?' : 'Khôi phục hồ sơ?'}
      confirmLabel={archiveAction?.archive ? 'Lưu trữ' : 'Khôi phục'}
      loading={archiveMutation.isPending}
      description={archiveAction
        ? `Chuyển hồ sơ “${archiveAction.contact.name}” sang danh sách ${archiveAction.archive ? 'đã lưu trữ' : 'đang dùng'}?`
        : ''}
      onClose={() => setArchiveAction(null)}
      onConfirm={async () => {
        if (!archiveAction || archiveMutation.isPending) return;
        try {
          await archiveMutation.mutateAsync({ id: archiveAction.contact.id, archive: archiveAction.archive });
          toast.success(archiveAction.archive ? 'Đã lưu trữ hồ sơ.' : 'Đã khôi phục hồ sơ.');
          setArchiveAction(null);
        } catch (error) {
          toast.error(contactErrorMessage(error));
        }
      }}
    />}
  </Stack>;
}

