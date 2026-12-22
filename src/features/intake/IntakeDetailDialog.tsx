import { CmsBadge as Chip, CmsDialog, CmsDialogColumns, CmsFacts, CmsPanel } from '../../components/cms';
import { useRef, useState } from 'react';
import { Alert, Box, Button, MenuItem, Pagination, Stack, TextField, Typography } from '@mui/material';
import { IdentityStore } from '../auth/identityStore';
import { useRolesQuery } from '../roles/api';
import { UserEditorDialog } from '../users/components/UserEditorDialog';
import { isAffiliateOnlyRole, intakeTransitions, intakeUpdateSchema, type IntakeSummary, type IntakeUpdate } from '@tinyhouse/contracts';
import { Controller, useForm, z, zodResolver } from '../../app/forms';
import { LoadingState } from '../../components/ui/feedback/LoadingState';
import { toast } from '../../lib/toast';
import { useIntakeDetail, useIntakeHistory, useIntakeUpdate } from './intake.api';
import { intakeColors, intakeDate, intakeKinds, intakeStatuses } from './intakePresentation';

function ProcessingForm({ data, reload, onBusy }: { data: IntakeSummary; reload: () => void; onBusy: (busy: boolean) => void }) {
  const mutation = useIntakeUpdate(data.id);
  const locked = useRef(false);
  const [uncertain, setUncertain] = useState(false);
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.input<typeof intakeUpdateSchema>, unknown, IntakeUpdate>({
    resolver: zodResolver(intakeUpdateSchema), defaultValues: { status: data.status, note: '', expectedRevision: data.revision },
  });
  const note = register('note');
  return <Box component="form" noValidate onSubmit={event => { void handleSubmit(async values => {
    if (locked.current || uncertain) return;
    locked.current = true; onBusy(true);
    try { await mutation.mutateAsync(values); toast.success('Đã cập nhật yêu cầu.'); }
    catch (error) {
      if ((error as {code?: string}).code !== 'SESSION_CHANGED') {
        toast.error(error instanceof Error ? error.message : 'Không thể xác nhận kết quả lưu.');
        setUncertain(true);
      }
    } finally { locked.current = false; onBusy(false); }
  })(event); }}>
    <Stack spacing={2}>
      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Xử lý yêu cầu</Typography>
      {uncertain && <Alert severity="warning" action={<Button color="inherit" onClick={reload}>Tải lại</Button>}>Tải lại yêu cầu để kiểm tra kết quả trước khi lưu tiếp.</Alert>}
      <Controller name="status" control={control} render={({ field }) => <TextField {...field} select label="Trạng thái" disabled={isSubmitting || uncertain}>
        {[data.status, ...intakeTransitions[data.status]].map(status => <MenuItem key={status} value={status}>{intakeStatuses[status]}</MenuItem>)}
      </TextField>} />
      <TextField {...note} inputRef={note.ref} ref={undefined} label="Ghi chú xử lý" multiline minRows={3} disabled={isSubmitting || uncertain}
        error={Boolean(errors.note)} helperText={errors.note?.message || 'Ghi lại kết quả liên hệ hoặc nội dung cần theo dõi.'} />
      <Button type="submit" variant="contained" disabled={isSubmitting || uncertain} sx={{ alignSelf: 'flex-end' }}>{isSubmitting ? 'Đang lưu…' : 'Lưu xử lý'}</Button>
    </Stack>
  </Box>;
}

function History({ id }: { id: string }) {
  const [page,setPage] = useState(1);
  const query = useIntakeHistory(id,page);
  return <Stack spacing={2}>
    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Lịch sử xử lý</Typography>
    {query.isError ? <Alert severity="error" action={<Button onClick={()=>void query.refetch()} color="inherit">Thử lại</Button>}>Không tải được lịch sử.</Alert>
      : !query.data ? <LoadingState minHeight={100} /> : !query.data.items.length ? <Typography color="text.secondary" variant="body2">Chưa có thao tác xử lý.</Typography>
      : query.data.items.map(item=><Box key={item.id} sx={{ borderLeft: '3px solid', borderColor: 'primary.main', pl: 2 }}>
        <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>{item.actorName}</Typography>
          <Typography variant="caption" color="text.secondary">{intakeDate(item.createdAt)}</Typography>
        </Stack>
        <Typography variant="body2" color="text.secondary">{item.fromStatus === item.toStatus ? `${intakeStatuses[item.toStatus]} · Thêm ghi chú` : `${intakeStatuses[item.fromStatus]} → ${intakeStatuses[item.toStatus]}`}</Typography>
        {item.note && <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{item.note}</Typography>}
      </Box>)}
    {query.data && query.data.pagination.totalPages > 1 && <Pagination page={page} count={query.data.pagination.totalPages} onChange={(_,next)=>setPage(next)} />}
  </Stack>;
}

function NewCollaboratorAccount({ name, phone, onClose }: { name: string; phone: string; onClose: () => void }) {
  const roles = useRolesQuery();
  if (!roles.data) return <CmsDialog title="Tạo tài khoản CTV" maxWidth="sm" onClose={onClose}>
    {roles.isError ? <Alert severity="error" action={<Button color="inherit" onClick={()=>void roles.refetch()}>Thử lại</Button>}>Không tải được nhóm CTV.</Alert> : <LoadingState />}
  </CmsDialog>;
  return <UserEditorDialog title="Tạo tài khoản CTV" initialValues={{ name, phone }} roles={roles.data.filter(role => isAffiliateOnlyRole(role.code))}
    currentUserId={IdentityStore.get()?.id || ''} onClose={onClose} />;
}

export function IntakeDetailDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const query = useIntakeDetail(id);
  const [busy,setBusy] = useState(false);
  const [reloadVersion,setReloadVersion] = useState(0);
  const data = query.data;
  const [accountOpen,setAccountOpen] = useState(false);
  return <CmsDialog title={data?.name || 'Yêu cầu tư vấn'} busy={busy} onClose={onClose}
    badge={data && <Chip label={intakeStatuses[data.status]} color={intakeColors[data.status]} />}
    subtitle={data ? `${intakeKinds[data.kind]} · ${data.phone}` : undefined}
    footer={<Button variant="outlined" color="secondary" onClick={onClose} disabled={busy}>Đóng</Button>}>
      {query.isError ? <Alert severity="error" action={<Button onClick={()=>void query.refetch()} color="inherit">Thử lại</Button>}>Không tải được yêu cầu.</Alert>
        : !data ? <LoadingState /> : <CmsDialogColumns main={<>
          {data.kind === 'collaborator_registration' && <Alert severity="info" action={<Button disabled={busy} onClick={()=>setAccountOpen(true)} color="inherit">Tạo tài khoản CTV</Button>}>Đã liên hệ và xác minh xong thì tạo tài khoản cho người này.</Alert>}
          <CmsPanel><ProcessingForm key={`${data.revision}:${reloadVersion}`} data={data} onBusy={setBusy} reload={()=>{
            void query.refetch().then(result=>{ if (!result.isError) setReloadVersion(value=>value+1); });
          }} /></CmsPanel>
          <CmsPanel><History key={data.revision} id={id} /></CmsPanel>
        </>} side={<CmsPanel title="Thông tin yêu cầu"><CmsFacts items={[
          { label: 'Điện thoại', value: <a href={`tel:${data.phone}`} style={{ color: 'inherit' }}>{data.phone}</a> },
          { label: 'Loại', value: intakeKinds[data.kind] },
          { label: 'Gửi lúc', value: intakeDate(data.createdAt) },
          { label: 'Cập nhật', value: intakeDate(data.updatedAt) },
          { label: 'Nhu cầu', value: data.need || 'Khách chưa ghi' },
        ]} /></CmsPanel>} />}
      {accountOpen && data && <NewCollaboratorAccount name={data.name} phone={data.phone} onClose={()=>setAccountOpen(false)} />}
  </CmsDialog>;
}
