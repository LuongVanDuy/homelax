import { BadgePercent, Building2, CalendarDays, ContactRound, Database, GraduationCap, HandCoins, History, House, ImagePlus, Inbox, LayoutDashboard, Newspaper, Palette, ReceiptText, ScanLine, Settings, ShieldCheck, Sparkles, Store, Tags, UserRoundCog, Users } from 'lucide-react';
import { AFFILIATE_ROLE_CODES, B2C_MANAGEMENT_ROLE_CODES, COMMISSION_HISTORY_ROLE_CODES, isAffiliateOnlyRole, ROLE_SYSTEM_CODES, type CmsRoleScreen } from '@tinyhouse/contracts';
import type { LucideIcon } from 'lucide-react';
import type { AppIdentity } from '../auth/identityStore.js';

// ctv_sale has no rent-share rate group, so the rate page would only ever be empty for them.
const ROOM_QUOTE_ROLE_CODES = [...AFFILIATE_ROLE_CODES.filter((code) => code !== 'ctv_sale'), ...B2C_MANAGEMENT_ROLE_CODES];

export const cmsNavigation = [
  { code: 'dashboard', label: 'Tổng quan', path: '/cms', group: 'Tổng quan', icon: LayoutDashboard, desc: 'Việc cần làm và số liệu chính', adminOnly: false },
  { code: 'bookings', label: 'Lịch xem phòng', path: '/cms/bookings', group: 'Khách hàng', icon: CalendarDays, desc: 'Tiếp nhận và xác nhận lịch hẹn', adminOnly: false },
  { code: 'deals', label: 'Giao dịch thuê', path: '/cms/deals', group: 'Khách hàng', icon: ReceiptText, desc: 'Hợp đồng, tiền cọc và lịch thuê', adminOnly: false },
  { code: 'intake', label: 'Yêu cầu tư vấn', path: '/cms/intake', group: 'Khách hàng', icon: Inbox, desc: 'Tiếp nhận và xử lý yêu cầu tư vấn, hợp tác', adminOnly: true },
  { code: 'customers', label: 'Khách hàng', path: '/cms/customers', group: 'Khách hàng', icon: ContactRound, desc: 'Hồ sơ khách hàng', adminOnly: false, roleCodes: ['b2c_admin'] },
  { code: 'buildings', label: 'Tòa nhà', path: '/cms/buildings', group: 'Kho phòng', icon: Building2, desc: 'Địa chỉ, chủ nhà, ảnh và vị trí tòa nhà', adminOnly: false },
  { code: 'rooms', label: 'Phòng & căn', path: '/cms/rooms', group: 'Kho phòng', icon: House, desc: 'Giá thuê, hình ảnh và tình trạng từng căn', adminOnly: false },
  { code: 'catalogs', label: 'Danh mục', path: '/cms/room-types', group: 'Kho phòng', icon: Tags, desc: 'Kiểu phòng, tiện ích và trường học', adminOnly: false, navigationOnly: true },
  { code: 'roomTypeCatalog', parentCode: 'catalogs', label: 'Kiểu phòng', path: '/cms/room-types', group: 'Kho phòng', icon: House, desc: 'Tên kiểu phòng dùng chung như Studio, 1N1K', permissionCode: 'rooms', adminOnly: false },
  { code: 'buildingAmenities', parentCode: 'catalogs', label: 'Tiện ích tòa', path: '/cms/amenities/buildings', group: 'Kho phòng', icon: Sparkles, desc: 'Danh mục tiện ích của tòa nhà', permissionCode: 'buildings', adminOnly: false },
  { code: 'roomAmenities', parentCode: 'catalogs', label: 'Tiện ích phòng', path: '/cms/amenities/rooms', group: 'Kho phòng', icon: Sparkles, desc: 'Danh mục tiện ích của phòng', permissionCode: 'rooms', adminOnly: false },
  { code: 'schools', parentCode: 'catalogs', label: 'Trường học', path: '/cms/schools', group: 'Kho phòng', icon: GraduationCap, desc: 'Trường dùng để tìm phòng gần trường', permissionCode: 'buildings', adminOnly: false },
  { code: 'myCustomers', label: 'Khách của tôi', path: '/cms/my-customers', group: 'Cộng tác viên', icon: ContactRound, desc: 'Khách bạn giới thiệu và tiến độ', adminOnly: false, roleCodes: AFFILIATE_ROLE_CODES, roleOnly: true },
  { code: 'collaborators', label: 'Cộng tác viên', path: '/cms/ctv', group: 'Cộng tác viên', icon: Users, desc: 'Hồ sơ và người phụ trách CTV', adminOnly: false, navigationOnly: true },
  { code: 'ctv', parentCode: 'collaborators', label: 'Hồ sơ CTV', path: '/cms/ctv', group: 'Cộng tác viên', icon: Users, desc: 'Hồ sơ cộng tác viên', adminOnly: true },
  { code: 'b2cTeam', parentCode: 'collaborators', label: 'Người phụ trách', path: '/cms/b2c-team', group: 'Cộng tác viên', icon: UserRoundCog, desc: 'Phân người phụ trách cho từng CTV', adminOnly: false, roleCodes: B2C_MANAGEMENT_ROLE_CODES },
  { code: 'commissionHistory', label: 'Hoa hồng', path: '/cms/commission-history', group: 'Cộng tác viên', icon: HandCoins, desc: 'Các khoản hoa hồng và việc cần duyệt', adminOnly: false, roleCodes: COMMISSION_HISTORY_ROLE_CODES, roleOnly: true },
  { code: 'commissionRates', label: 'Mức và cách chia', path: '/cms/room-quotes', group: 'Cộng tác viên', icon: BadgePercent, desc: 'Mức hoa hồng theo căn và tỷ lệ chia', adminOnly: false, navigationOnly: true },
  { code: 'roomQuotes', parentCode: 'commissionRates', label: 'Mức hoa hồng theo căn', path: '/cms/room-quotes', group: 'Cộng tác viên', icon: BadgePercent, desc: 'Hoa hồng ước tính và chi phí theo căn', adminOnly: false, roleCodes: ROOM_QUOTE_ROLE_CODES },
  { code: 'commissionConfig', parentCode: 'commissionRates', label: 'Cách chia hoa hồng', path: '/cms/commission-config', group: 'Cộng tác viên', icon: Settings, desc: 'Tỷ lệ chia và loại cộng tác viên', adminOnly: true },
  { code: 'salesImage', label: 'Ảnh bán phòng', path: '/cms/sales-image', group: 'Cộng tác viên', icon: ImagePlus, desc: 'Tạo ảnh giới thiệu phòng có số điện thoại của bạn', adminOnly: false, roleCodes: AFFILIATE_ROLE_CODES, roleOnly: true },
  { code: 'blog', label: 'Bài viết', path: '/cms/blog', group: 'Website', icon: Newspaper, desc: 'Biên tập và xuất bản tin tức', adminOnly: false, roleCodes: ['building_manager'] },
  { code: 'shop', label: 'Gian hàng', path: '/cms/shop', group: 'Website', icon: Store, desc: 'Sản phẩm đặt hàng qua Zalo', adminOnly: false, roleCodes: ['building_manager'] },
  { code: 'homeBanner', label: 'Banner Trang chủ', path: '/cms/home-banner', group: 'Website', icon: ImagePlus, desc: 'Ảnh đầu Trang chủ', adminOnly: false, roleCodes: ['building_manager'] },
  { code: 'websiteAppearance', label: 'Giao diện & CSS', path: '/cms/website-appearance', group: 'Website', icon: Palette, desc: 'Video review, chữ Trang chủ và CSS theo thiết bị', adminOnly: false, roleCodes: ['building_manager'] },
  { code: 'websiteTracking', label: 'Mã quảng cáo', path: '/cms/website-tracking', group: 'Website', icon: ScanLine, desc: 'Google Tag Manager và Google Ads', adminOnly: true },
  { code: 'users', label: 'Tài khoản', path: '/cms/users', group: 'Hệ thống', icon: UserRoundCog, desc: 'Tạo, duyệt và khóa tài khoản', adminOnly: true },
  { code: 'permissions', label: 'Vai trò & quyền', path: '/cms/permissions', group: 'Hệ thống', icon: ShieldCheck, desc: 'Mỗi vai trò được xem và làm gì', adminOnly: true },
  { code: 'database', label: 'Sao lưu dữ liệu', path: '/cms/database', group: 'Hệ thống', icon: Database, desc: 'Sao lưu và khôi phục dữ liệu', adminOnly: true },
  { code: 'auditlog', label: 'Nhật ký hoạt động', path: '/cms/auditlog', group: 'Hệ thống', icon: History, desc: 'Ai đã làm gì trong hệ thống', adminOnly: false },
] as const satisfies ReadonlyArray<{
  code: CmsRoleScreen | 'catalogs' | 'collaborators' | 'commissionRates' | 'homeBanner' | 'websiteAppearance' | 'websiteTracking' | 'b2cTeam' | 'roomQuotes' | 'blog' | 'shop' | 'intake' | 'buildingAmenities' | 'roomTypeCatalog' | 'roomAmenities' | 'schools' | 'customers' | 'ctv' | 'commissionConfig' | 'myCustomers' | 'salesImage' | 'commissionHistory' | 'users' | 'permissions' | 'database';
  parentCode?: string;
  permissionCode?: CmsRoleScreen;
  roleCodes?: readonly string[];
  roleOnly?: boolean;
  navigationOnly?: boolean;
  label: string; path: string; group: string; icon: LucideIcon; desc: string; adminOnly: boolean;
}>;

export type CmsSection = typeof cmsNavigation[number]['code'];

export function isCmsAdministrator(user: AppIdentity) {
  return ROLE_SYSTEM_CODES.some((code) => code === user?.roleCode);
}

/** Mirrors screen/role gates for navigation; the backend remains authoritative. */
export function getCmsNavigation(user: AppIdentity) {
  const screens = Array.isArray(user?.allowedScreens) ? user.allowedScreens : [];
  const admin = isCmsAdministrator(user);
  const roleCode = String(user?.roleCode || '');

  const directlyAccessible = cmsNavigation.filter((item) => {
    if ('navigationOnly' in item && item.navigationOnly) return false;
    const requiredScreen = 'permissionCode' in item && item.permissionCode
      ? item.permissionCode
      : item.code;
    const roleGranted = 'roleCodes' in item && (item.roleCodes as readonly string[] | undefined)?.includes(roleCode);
    const fixedConsumerRole = isAffiliateOnlyRole(roleCode) || roleCode === 'commission_accountant';
    if (fixedConsumerRole && !roleGranted) return false;
    const roleOnly = 'roleOnly' in item && Boolean(item.roleOnly);
    if (roleOnly && !roleGranted) return false;
    return (!item.adminOnly || admin) &&
      (admin || roleGranted || screens.includes('*') || screens.includes(requiredScreen));
  });

  return cmsNavigation.filter((item) => {
    if ('navigationOnly' in item && item.navigationOnly) {
      return directlyAccessible.some((child) => 'parentCode' in child && child.parentCode === item.code);
    }
    return directlyAccessible.some((allowed) => allowed.code === item.code);
  }).map(item => {
    if (!('navigationOnly' in item && item.navigationOnly)) return item;
    const firstChild = directlyAccessible.find(child => 'parentCode' in child && child.parentCode === item.code);
    return { ...item, path: firstChild?.path || item.path };
  });
}

/** Page behind a CMS path. Menu groups are never pages, even though they link to their first page. */
export function cmsPageForPath(path: string) {
  const pages = cmsNavigation.filter((item) => !('navigationOnly' in item && item.navigationOnly));
  return pages.find((item) => item.path === path || (item.code === 'dashboard' && path === '/cms/dashboard'))
    || pages.filter((item) => item.path !== '/cms' && path.startsWith(`${item.path}/`))
      .sort((a, b) => b.path.length - a.path.length)[0];
}

type NavigationEntry = { code: string; parentCode?: string; navigationOnly?: boolean; group: string };

/**
 * Sidebar entries by work area. Reference pages that are rarely opened share one entry and appear as
 * tabs on the page; an entry that would hold a single page is replaced by that page.
 */
export function cmsMenu<T extends NavigationEntry>(navigation: readonly T[]) {
  const pages = navigation.filter((item) => !item.navigationOnly);
  const entries = navigation.filter((item) => !item.parentCode).map((item) => {
    const children = item.navigationOnly ? pages.filter((page) => page.parentCode === item.code) : [item];
    return { item: children.length === 1 ? children[0] : item, pages: children };
  });
  return [...new Set(entries.map(({ item }) => item.group))].map((group) => ({ group, entries: entries.filter(({ item }) => item.group === group) }));
}
