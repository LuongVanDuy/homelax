import { CmsFilterField, CmsActionsCell, CmsRowActions, CmsPageHeader, CmsQueueTabs, CmsListCard, CmsFilterBar, CmsBadge as Chip, CmsTable as Table, CmsTablePagination as TablePagination } from '../../components/cms';

import { useState } from 'react';
import { Alert, Box, Button, InputAdornment, LinearProgress, MenuItem, Stack, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Eye, Inbox, Search } from 'lucide-react';
import type { IntakeListQuery } from '@tinyhouse/contracts';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { EmptyState } from '../../components/ui/feedback/EmptyState';
import { LoadingState } from '../../components/ui/feedback/LoadingState';
import { useCmsPageBounds } from '../cms/useCmsPageBounds';
import { useCmsRecordDialog } from '../cms/useCmsRecordDialog';
import { useIntakeList } from './intake.api';
import { intakeColors, intakeDate, intakeKinds, intakeStatuses } from './intakePresentation';
import { IntakeDetailDialog } from './IntakeDetailDialog';

export function IntakePage() {
  const { selectedId, openDetails, close, params } = useCmsRecordDialog('request', []);
  const [search,setSearch] = useState('');
  const [kind,setKind] = useState('');
  const [status,setStatus] = useState(() => { const requested = params.get('group') || ''; return requested in intakeStatuses ? requested : ''; });
  const waiting = useIntakeList({ status: 'new', page: 1, pageSize: 1 });
  const [order,setOrder] = useState<'asc'|'desc'>('desc');
  const [page,setPage] = useState(0);
  const [pageSize,setPageSize] = useState(10);
  const debounced = useDebouncedValue(search,350);
  const query = useIntakeList({ search: debounced, kind: kind as IntakeListQuery['kind'] || undefined,
    status: status as IntakeListQuery['status'] || undefined, order, sort: 'createdAt', page: page+1, pageSize });
  const count = query.data?.pagination.total || 0;
  const { correcting, canShowPagination } = useCmsPageBounds(page, pageSize, query, setPage);
  const hasFilters = Boolean(search.trim() || kind || status);
  return <Stack spacing={3}>
    <CmsPageHeader title={<> Yêu cầu tư vấn / hợp tác </>} description={<> Tiếp nhận, liên hệ và theo dõi kết quả xử lý. </>} />
    {query.isError && <Alert severity="error" action={<Button onClick={()=>void query.refetch()} color="inherit">Thử lại</Button>}>Không tải được danh sách yêu cầu.</Alert>}
    <CmsListCard variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
      <Box sx={{ height: 3 }}>{query.isFetching && <LinearProgress sx={{ height: 3 }} />}</Box>
      <CmsQueueTabs label="Trạng thái yêu cầu" value={status || 'all'}
        onChange={value => { setStatus(value === 'all' ? '' : value); setPage(0); }}
        tabs={[{ value: 'all', label: 'Tất cả' }, ...Object.entries(intakeStatuses).map(([value,label]) => ({ value, label,
          ...(value === 'new' ? { count: waiting.data?.pagination.total, attention: true } : {}) }))]} />
      <CmsFilterBar>
        <CmsFilterField label="Tìm yêu cầu" placeholder="Tên, SĐT hoặc nhu cầu" value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}}
          slotProps={{ inputLabel: { shrink:true }, input:{startAdornment:<InputAdornment position="start"><Search size={18}/></InputAdornment>} }} />
        <CmsFilterField select label="Loại yêu cầu" value={kind} onChange={e=>{setKind(e.target.value);setPage(0);}} slotProps={{ inputLabel:{shrink:true},select:{displayEmpty:true} }}>
          <MenuItem value="">Tất cả loại yêu cầu</MenuItem>{Object.entries(intakeKinds).map(([value,label])=><MenuItem key={value} value={value}>{label}</MenuItem>)}
        </CmsFilterField>
        <CmsFilterField select label="Thời gian nhận" value={order} onChange={e=>{setOrder(e.target.value as 'asc'|'desc');setPage(0);}}>
          <MenuItem value="desc">Mới nhất</MenuItem><MenuItem value="asc">Cũ nhất</MenuItem>
        </CmsFilterField>
      </CmsFilterBar>
      {query.isPending || correcting ? <LoadingState /> : !query.data ? null : !query.data.items.length ?
        <EmptyState icon={<Inbox size={32}/>} title={hasFilters ? 'Không có yêu cầu phù hợp' : 'Chưa có yêu cầu'}
          description={hasFilters ? 'Thử đổi từ khóa, loại yêu cầu hoặc trạng thái.' : 'Các yêu cầu được gửi sẽ xuất hiện tại đây.'}
          action={hasFilters ? <Button onClick={() => { setSearch(''); setKind(''); setStatus(''); setPage(0); }}>Xóa bộ lọc</Button> : undefined} /> :
        <TableContainer><Table sx={{ minWidth: 820 }} aria-label="Yêu cầu tư vấn và hợp tác">
          <TableHead><TableRow>{['Người gửi','Loại yêu cầu','Nhu cầu','Tiếp nhận lúc','Trạng thái'].map(label=><TableCell key={label}>{label}</TableCell>)}<CmsActionsCell>Thao tác</CmsActionsCell></TableRow></TableHead>
          <TableBody>{query.data?.items.map(item=><TableRow key={item.id} hover>
            <TableCell><Typography variant="body2" sx={{ fontWeight: 700, maxWidth:200,overflowWrap:'anywhere' }}>{item.name}</Typography><Typography variant="body2" component="a" href={`tel:${item.phone}`} color="text.secondary">{item.phone}</Typography></TableCell>
            <TableCell>{intakeKinds[item.kind]}</TableCell>
            <TableCell sx={{ maxWidth:260 }}><Typography variant="body2" sx={{ display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical',overflow:'hidden',overflowWrap:'anywhere' }}>{item.need || '-'}</Typography></TableCell>
            <TableCell sx={{ whiteSpace:'nowrap' }}>{intakeDate(item.createdAt)}</TableCell>
            <TableCell><Chip size="small" color={intakeColors[item.status]} label={intakeStatuses[item.status]} sx={{color:'common.white'}} /></TableCell>
            <CmsActionsCell><CmsRowActions actions={[{id:'view',label:`Xem yêu cầu của ${item.name}`,icon:<Eye size={18}/>,onClick:()=>openDetails(item.id)}]} /></CmsActionsCell>
          </TableRow>)}</TableBody>
        </Table></TableContainer>}
      {canShowPagination && <TablePagination component="div" count={count} page={page} rowsPerPage={pageSize} rowsPerPageOptions={[10,20,50]} onPageChange={(_,next)=>setPage(next)}
        onRowsPerPageChange={e=>{setPageSize(Number(e.target.value));setPage(0);}} labelRowsPerPage="Số dòng" labelDisplayedRows={({from,to,count:total})=>`${from}–${to} / ${total}`} />}
    </CmsListCard>
    {selectedId && <IntakeDetailDialog key={selectedId} id={selectedId} onClose={close} />}
  </Stack>;
}
