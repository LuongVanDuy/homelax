import { CmsBadge as Chip, CmsDialog, CmsDialogColumns, CmsFacts, CmsPanel, CmsPhotoGrid } from '../../../components/cms';
import { Button, Typography } from '@mui/material';
import { Pencil, Phone } from 'lucide-react';
import type { BuildingRecord } from '../building.types';
import { formatPriceRange, hasBuildingLocation } from '../buildingPresentation';

export function BuildingDetailsDialog({ building, onEdit, onClose }: { building: BuildingRecord; onEdit: () => void; onClose: () => void }) {
  const archived = building.status === 'archived';
  const host = building.hostName || building.hostPhone || building.hostEmail;
  return <CmsDialog title={`Tòa ${building.code}`} subtitle={[building.address, building.ward].filter(Boolean).join(', ')} onClose={onClose}
    badge={<Chip size="small" label={archived ? 'Đã lưu trữ' : 'Đang hoạt động'} color={archived ? 'warning' : 'success'} />}
    footer={<>
      <Button variant="outlined" color="secondary" onClick={onClose}>Đóng</Button>
      <Button variant="contained" startIcon={<Pencil size={17} />} onClick={onEdit}>Chỉnh sửa</Button>
    </>}>
    <CmsDialogColumns main={<CmsPanel title={`Ảnh tòa nhà (${building.images.length})`}>
      <CmsPhotoGrid images={building.images} />
    </CmsPanel>} side={<>
      <CmsPanel title="Thông tin">
        <CmsFacts items={[
          { label: 'Loại tòa', value: building.ownerType === 'tiny' ? 'Tòa Homelax' : 'Tòa đối tác' },
          { label: 'Căn trống', value: building.vacantRoomsCount },
          { label: 'Khoảng giá', value: formatPriceRange(building) },
          { label: 'Vị trí', value: hasBuildingLocation(building) ? `${building.latitude}, ${building.longitude}` : 'Chưa có tọa độ' },
        ]} />
      </CmsPanel>
      <CmsPanel title="Chủ nhà / người quản lý" action={building.hostPhone && <Button size="small" color="secondary" startIcon={<Phone size={16} />} href={`tel:${building.hostPhone}`}>Gọi</Button>}>
        {host ? <CmsFacts items={[
          { label: 'Họ tên', value: building.hostName }, { label: 'Điện thoại', value: building.hostPhone }, { label: 'Email', value: building.hostEmail },
        ]} /> : <Typography variant="body2" color="text.secondary">Chưa có thông tin.</Typography>}
      </CmsPanel>
    </>} />
  </CmsDialog>;
}
