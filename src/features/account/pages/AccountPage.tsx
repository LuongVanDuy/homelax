import { CmsPageHeader, CmsBadge as Chip, CmsTable as Table, CmsTablePagination as TablePagination, CmsDialogColumns, CmsFacts, CmsLinkRow, CmsListCard, CmsPanel, CmsQueueTabs } from '../../../components/cms';

import { useState, type ReactNode } from 'react';
import { Alert, Avatar, Box, Button, Divider, LinearProgress, Stack, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { ArrowLeft, KeyRound, LockKeyhole, Pencil, Settings2, ShieldCheck, UserRound, UsersRound } from 'lucide-react';
import { Link as RouterLink, useNavigate } from 'react-router';
import { CMS_ROLE_SCREENS, isAffiliateOnlyRole, isAffiliateRole, type AccountDetail, type UserStatus } from '@tinyhouse/contracts';
import type { AppIdentity } from '../../auth/identityStore';
import { isCmsAdministrator } from '../../cms/navigation';
import { useRolesQuery } from '../../roles/api/role.queries';
import { useUserStatusMutation } from '../../users/api';
import { canonicalUserStatus, userErrorMessage } from '../../users/userPresentation';
import { UserEditorDialog } from '../../users/components/UserEditorDialog';
import { ResetUserPasswordDialog } from '../../users/components/ResetUserPasswordDialog';
import { ConfirmDialog } from '../../../components/ui/dialogs/ConfirmDialog';
import { toast } from '../../../lib/toast';
import { AccountProfileDialog } from '../components/AccountProfileDialog';
import { AccountPasswordDialog } from '../components/AccountPasswordDialog';
import { EmailVerificationPanel } from '../components/EmailVerificationPanel';
import { useAccountActivityQuery, useAccountDetailQuery, useAccountLinksQuery, useRefreshAccountData } from '../api/account.api';

function accountDisplayTime(value: string | null | undefined) {
  if (!value) return 'Chưa ghi nhận';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'Chưa ghi nhận' : new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short',
  }).format(parsed);
}

const orMissing = (value: ReactNode) => value || 'Chưa cung cấp';

const scopeLabels = { none: 'Không có quyền', assigned: 'Chỉ dữ liệu được phân công', all: 'Toàn bộ dữ liệu' };
function AccessPanel({ data }: { data: AccountDetail }) {
  const p = data.permissions;
  const role = data.user.roleCode;
  const labels = new Map<string, string>(CMS_ROLE_SCREENS.map(item => [item.code, item.label]));
  const screens = isAffiliateOnlyRole(role)
    ? ['Khách của tôi', 'Tạo ảnh bán phòng', 'Lịch sử hoa hồng']
    : role === 'commission_accountant'
      ? ['Lịch sử hoa hồng · duyệt và xác nhận thanh toán']
      : p.allowedScreens.map(code => code === '*' ? 'Toàn quyền quản trị' : labels.get(code) || code);
  const actions = [
    [p.bookingCanAssign, 'Phân lịch'], [p.bookingCanReassign, 'Phân lại lịch'],
    [p.bookingCanTransition, 'Cập nhật trạng thái lịch'], [p.bookingCanCancel, 'Hủy lịch'],
    [p.bookingCanReschedule, 'Đổi giờ hẹn'], [p.dealCanCreate, 'Tạo giao dịch từ lịch'],
    [p.dealCanCreateDirect, 'Tạo giao dịch trực tiếp'], [p.dealCanManageContractDeposit, 'Quản lý hợp đồng/cọc'],
    [p.dealCanManageRentalSchedule, 'Cập nhật lịch thuê'], [p.dealCanManageLifecycle, 'Đổi căn / hủy giao dịch'],
  ] as const;
  return <CmsPanel title="Quyền đang áp dụng">
    <Stack spacing={2}>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        {screens.length ? screens.map(label => <Chip key={label} label={label} size="small" variant="outlined" />) : <Typography color="text.secondary" variant="body2">Chưa được cấp màn hình nghiệp vụ.</Typography>}
      </Stack>
      <CmsFacts items={[
        { label: 'Vai trò', value: data.user.roleName || role },
        { label: 'Lịch xem', value: scopeLabels[p.bookingScope] },
        { label: 'Giao dịch', value: scopeLabels[p.dealScope] },
      ]} />
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        {actions.filter(([enabled]) => enabled).map(([, label]) => <Chip key={label} label={label} color="primary" size="small" variant="outlined" />)}
      </Stack>
    </Stack>
  </CmsPanel>;
}

function Pagination({ page, total, onPage }: { page: number; total: number; onPage: (page: number) => void }) {
  return <TablePagination component="div" count={total} page={page - 1} rowsPerPage={10} rowsPerPageOptions={[10]}
    labelRowsPerPage="Số dòng" labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
    getItemAriaLabel={type => type === 'next' ? 'Trang tiếp theo' : type === 'previous' ? 'Trang trước' : type}
    onPageChange={(_, next) => onPage(next + 1)} sx={{ '& .MuiTablePagination-toolbar': { flexWrap: 'wrap' } }} />;
}

/** Same safe detail view; own-account and administrator modes have separate API authority. */
export function AccountPage({ currentUser, userId }: { currentUser: AppIdentity; userId?: string }) {
  const navigate = useNavigate();
  const administrator = isCmsAdministrator(currentUser);
  const permitted = Boolean(currentUser?.id) && (!userId || administrator);
  const self = !userId || userId === currentUser?.id;
  const [tab, setTab] = useState<'profile' | 'access' | 'links' | 'activity'>('profile');
  const [profileOpen, setProfileOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [adminEditor, setAdminEditor] = useState(false);
  const [resetPassword, setResetPassword] = useState(false);
  const [nextStatus, setNextStatus] = useState<UserStatus | null>(null);
  const [activityPage, setActivityPage] = useState(1);
  const [linksPage, setLinksPage] = useState(1);
  const detail = useAccountDetailQuery(userId, permitted);
  const roles = useRolesQuery(administrator && Boolean(userId));
  const related = administrator && Boolean(userId) && permitted;
  const activity = useAccountActivityQuery(userId || '', activityPage, related && tab === 'activity');
  const links = useAccountLinksQuery(userId || '', linksPage, related && tab === 'links');
  const changeStatus = useUserStatusMutation();
  const refresh = useRefreshAccountData();
  const data = detail.data;

  if (!permitted) return <Alert severity="error">Bạn không có quyền xem tài khoản này.</Alert>;
  if (detail.isError) return <Alert severity="error" action={<Button color="inherit" onClick={() => void detail.refetch()}>Thử lại</Button>}>
    Không tải được tài khoản hoặc tài khoản không còn tồn tại. <Button color="inherit" onClick={() => navigate(userId ? '/cms/users' : '/cms')}>Quay lại</Button>
  </Alert>;
  if (!data) return <Stack spacing={2} aria-busy="true"><Typography>Đang tải thông tin tài khoản…</Typography><LinearProgress /></Stack>;
  const user = data.user;
  const status = canonicalUserStatus(user.status);
  const statusColor = status === 'Hoạt động' ? 'success' : status === 'Chờ duyệt' ? 'warning' : status === 'Đã khóa' ? 'error' : 'default';
  const birth = user.birthDate ? user.birthDate.split('-').reverse().join('/') : '';

  return <Stack spacing={2}>
    <CmsPageHeader title={userId ? 'Chi tiết tài khoản' : 'Tài khoản của tôi'} description={userId ? 'Hồ sơ, quyền và lịch sử của tài khoản này.' : 'Thông tin cá nhân và bảo mật.'}
      navigation={userId && <Button component={RouterLink} to="/cms/users" color="secondary" size="small" startIcon={<ArrowLeft size={17} />} sx={{ ml: -1 }}>Danh sách tài khoản</Button>}
      actions={userId && self && <Button component={RouterLink} to="/cms/account" variant="outlined" color="secondary" startIcon={<UserRound size={17} />}>Trang cá nhân của tôi</Button>} />

    <CmsPanel>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5} sx={{ alignItems: { md: 'center' } }}>
        <Avatar src={user.avatar || undefined} alt={user.name} sx={{ width: 64, height: 64, fontSize: 24, fontWeight: 700, bgcolor: 'primary.light', color: 'primary.dark' }}>{user.name.slice(0, 1)}</Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography component="h2" variant="h6" sx={{ fontWeight: 800, overflowWrap: 'anywhere' }}>{user.name}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere', mb: 1 }}>{user.email}</Typography>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            <Chip label={status} color={statusColor} size="small" variant="outlined" />
            <Chip label={user.roleName || user.roleCode} size="small" variant="outlined" />
            {self && <Chip label="Tài khoản của bạn" size="small" />}
          </Stack>
        </Box>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          <Button variant="contained" startIcon={<Pencil size={17} />} onClick={() => setProfileOpen(true)}>Sửa hồ sơ</Button>
          {related && <Button variant="outlined" color="secondary" startIcon={<Settings2 size={17} />} onClick={() => setAdminEditor(true)} disabled={!roles.data?.length || roles.isError}>Quản lý tài khoản</Button>}
        </Stack>
      </Stack>
    </CmsPanel>

    <CmsListCard><CmsQueueTabs label="Thông tin tài khoản" value={tab} onChange={setTab} tabs={[
      { value: 'profile', label: 'Thông tin chung' }, { value: 'access', label: 'Vai trò & quyền' },
      ...(related ? [{ value: 'links' as const, label: 'Hồ sơ liên kết' }, { value: 'activity' as const, label: 'Nhật ký' }] : []),
    ]} /></CmsListCard>

    {tab === 'profile' && <CmsDialogColumns main={<>
      <CmsPanel title="Hồ sơ cá nhân">
        <CmsFacts items={[
          { label: 'Họ và tên', value: user.name },
          { label: 'Điện thoại', value: orMissing(user.phone) },
          { label: 'Email', value: user.email },
          { label: 'Giới tính', value: orMissing(user.gender && { male: 'Nam', female: 'Nữ', other: 'Khác' }[user.gender]) },
          { label: 'Ngày sinh', value: orMissing(birth) },
          { label: 'Địa chỉ', value: orMissing(user.address) },
          { label: 'Xác thực email', value: !self && (user.emailVerifiedAt ? `Đã xác thực lúc ${accountDisplayTime(user.emailVerifiedAt)}` : 'Chưa xác thực') },
        ]} />
        {self && <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}><EmailVerificationPanel key={user.id} verifiedAt={user.emailVerifiedAt} /></Box>}
      </CmsPanel>
      <CmsPanel title="Thông tin hệ thống">
        <CmsFacts items={[
          { label: 'Mã tài khoản', value: user.id },
          { label: 'Ngày tạo', value: accountDisplayTime(user.createdAt) },
          { label: 'Cập nhật', value: accountDisplayTime(user.updatedAt) },
        ]} />
      </CmsPanel>
    </>} side={<>
      <CmsPanel title="Bảo mật">
        <Stack spacing={2}>
          <CmsFacts items={[
            { label: 'Đăng nhập', value: user.authProvider === 'local' ? 'Email và mật khẩu' : user.authProvider },
            { label: 'Mật khẩu', value: data.security.passwordSet ? 'Đã thiết lập' : 'Chưa thiết lập' },
            { label: 'Phiên đang mở', value: String(data.security.activeRefreshSessions) },
            { label: 'Hoạt động cuối', value: accountDisplayTime(data.security.lastRefreshAt) },
          ]} />
          {self ? <Button variant="outlined" color="secondary" startIcon={<KeyRound size={17} />} onClick={() => setPasswordOpen(true)} disabled={!data.security.passwordSet}>Đổi mật khẩu</Button>
            : <Button variant="outlined" color="secondary" startIcon={<KeyRound size={17} />} onClick={() => setResetPassword(true)}>Đặt lại mật khẩu</Button>}
        </Stack>
      </CmsPanel>
      {related && !self && <CmsPanel title="Trạng thái tài khoản">
        <Stack spacing={1.5}>
          <Typography variant="body2" color="text.secondary">{status === 'Hoạt động' ? 'Khóa sẽ chặn đăng nhập. Dữ liệu vẫn được giữ và có thể mở lại.' : status === 'Chờ duyệt' ? 'Tài khoản đang chờ duyệt để đăng nhập.' : 'Tài khoản hiện không đăng nhập được.'}</Typography>
          <Stack direction="row" useFlexGap sx={{ gap: 1, flexWrap: 'wrap' }}>
            <Button variant={status === 'Hoạt động' ? 'outlined' : 'contained'} color={status === 'Hoạt động' ? 'error' : 'primary'} startIcon={<LockKeyhole size={17} />}
              onClick={() => setNextStatus(status === 'Hoạt động' ? 'Đã khóa' : 'Hoạt động')} disabled={changeStatus.isPending}>
              {status === 'Hoạt động' ? 'Khóa tài khoản' : status === 'Chờ duyệt' ? 'Duyệt tài khoản' : 'Kích hoạt tài khoản'}
            </Button>
            {status === 'Chờ duyệt' && <Button variant="outlined" color="error" onClick={() => setNextStatus('Từ chối')} disabled={changeStatus.isPending}>Từ chối</Button>}
          </Stack>
        </Stack>
      </CmsPanel>}
    </>} />}
    {tab === 'access' && <AccessPanel data={data} />}

    {related && tab === 'links' && <CmsPanel title="Hồ sơ liên kết">
      <Stack spacing={2}>
                {links.isPending ? <LinearProgress /> : links.isError ? <Alert severity="error" action={<Button color="inherit" onClick={() => void links.refetch()}>Thử lại</Button>}>Không tải được hồ sơ liên kết.</Alert> : !links.data?.items.length ? <Typography color="text.secondary">Chưa có hồ sơ liên kết.</Typography> : links.data.items.map((item, index) => <CmsLinkRow key={`${item.kind}-${item.id}`} icon={UsersRound} divider={index > 0} title={item.name || item.id}
          caption={[item.kind === 'customer' ? 'Khách hàng' : 'Cộng tác viên', item.archivedAt && 'Đã lưu trữ'].filter(Boolean).join(', ')}
          onClick={() => navigate(item.kind === 'customer' ? `/cms/customers?customer=${encodeURIComponent(item.id)}` : '/cms/ctv')} />)}
        {links.data && <Pagination page={linksPage} total={links.data.pagination.total} onPage={setLinksPage} />}
      </Stack>
    </CmsPanel>}

    {related && tab === 'activity' && <CmsPanel title="Nhật ký tài khoản">
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Thao tác của người dùng và các lần quản trị trực tiếp tài khoản{activity.data ? ` trong ${activity.data.retentionDays} ngày lưu trữ` : ''}. Thời gian UTC+7.</Typography>
      {activity.isPending ? <LinearProgress /> : activity.isError ? <Alert severity="error" action={<Button color="inherit" onClick={() => void activity.refetch()}>Thử lại</Button>}>Không tải được nhật ký.</Alert> : !activity.data?.items.length ? <Typography color="text.secondary">Chưa có hoạt động trong thời hạn lưu trữ.</Typography> : <>
        <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
          <Table size="small" aria-label="Nhật ký tài khoản"><TableHead><TableRow><TableCell>Thời gian</TableCell><TableCell>Người thực hiện</TableCell><TableCell>Thao tác</TableCell><TableCell>Nội dung</TableCell></TableRow></TableHead>
            <TableBody>{activity.data.items.map(item => <TableRow key={item.id}>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>{accountDisplayTime(item.createdAt)}</TableCell>
              <TableCell><Typography variant="body2">{item.userName || 'Hệ thống'}</Typography><Typography variant="caption" color="text.secondary">{item.userEmail}</Typography></TableCell>
              <TableCell>{item.action}</TableCell><TableCell sx={{ overflowWrap: 'anywhere' }}>{item.summary}<Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{item.entityType} · {item.entityId}</Typography></TableCell>
            </TableRow>)}</TableBody>
          </Table>
        </TableContainer>
        <Stack spacing={2} divider={<Divider />} sx={{ display: { xs: 'flex', md: 'none' } }}>{activity.data.items.map(item => <Box key={item.id}>
          <Typography variant="caption" color="text.secondary">{accountDisplayTime(item.createdAt)} · {item.action}</Typography>
          <Typography variant="body2" sx={{ overflowWrap: 'anywhere', my: 0.5 }}>{item.summary}</Typography>
          <Typography variant="caption">{item.userName || 'Hệ thống'}</Typography>
        </Box>)}</Stack>
      </>}
      {activity.data && <Pagination page={activityPage} total={activity.data.pagination.total} onPage={setActivityPage} />}
    </CmsPanel>}

    {!userId && isAffiliateRole(user.roleCode) && <CmsPanel title="Không gian làm việc CTV">
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
        <Button component={RouterLink} to="/cms/my-customers" variant="outlined" color="secondary" startIcon={<UsersRound size={17} />}>Khách của tôi</Button>
        <Button component={RouterLink} to="/cms/commission-history" variant="outlined" color="secondary" startIcon={<ShieldCheck size={17} />}>Hoa hồng</Button>
        <Button component={RouterLink} to="/cms/sales-image" variant="outlined" color="secondary">Tạo ảnh bán phòng</Button>
      </Stack>
    </CmsPanel>}
    {roles.isError && related && <Alert severity="warning" action={<Button color="inherit" onClick={() => void roles.refetch()}>Thử lại</Button>}>Không tải được danh mục vai trò để chỉnh sửa quyền.</Alert>}
    {profileOpen && <AccountProfileDialog user={user} self={self} onClose={() => setProfileOpen(false)} />}
    {passwordOpen && self && <AccountPasswordDialog onClose={() => setPasswordOpen(false)} />}
    {adminEditor && related && roles.data && <UserEditorDialog user={user} roles={roles.data} currentUserId={String(currentUser?.id || '')} onClose={() => { setAdminEditor(false); void refresh(); }} />}
    {resetPassword && !self && <ResetUserPasswordDialog user={user} onClose={() => { setResetPassword(false); void refresh(); }} />}
    <ConfirmDialog open={nextStatus !== null} loading={changeStatus.isPending} onClose={() => setNextStatus(null)}
      title="Đổi trạng thái tài khoản?" description={`Chuyển tài khoản ${user.name} sang “${nextStatus || ''}”?`} confirmLabel="Xác nhận"
      danger={nextStatus === 'Đã khóa' || nextStatus === 'Từ chối'} onConfirm={async () => {
        if (!nextStatus || changeStatus.isPending || self) return;
        try { await changeStatus.mutateAsync({ id: user.id, status: nextStatus }); setNextStatus(null); toast.success('Đã cập nhật trạng thái.'); await refresh().catch(() => undefined); }
        catch (error) { toast.error(userErrorMessage(error)); }
      }} />
  </Stack>;
}
