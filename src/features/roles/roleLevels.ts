import type { RoleWrite } from '@tinyhouse/contracts';

type BookingRights = Pick<RoleWrite, 'bookingScope' | 'bookingCanAssign' | 'bookingCanReassign' | 'bookingCanTransition' | 'bookingCanCancel' | 'bookingCanReschedule'>;
type DealRights = Pick<RoleWrite, 'dealScope' | 'dealCanCreate' | 'dealCanCreateDirect' | 'dealCanManageContractDeposit' | 'dealCanManageRentalSchedule' | 'dealCanManageLifecycle'>;

const booking = (bookingScope: RoleWrite['bookingScope'], assign: boolean, handle: boolean, cancel = assign): BookingRights => ({
  bookingScope, bookingCanAssign: assign, bookingCanReassign: assign, bookingCanTransition: handle, bookingCanReschedule: handle, bookingCanCancel: cancel,
});
const deal = (dealScope: RoleWrite['dealScope'], manage: boolean): DealRights => ({
  dealScope, dealCanCreate: manage, dealCanCreateDirect: manage, dealCanManageContractDeposit: manage,
  dealCanManageRentalSchedule: manage, dealCanManageLifecycle: manage,
});

/** Plain-language levels; individual switches remain available for unusual roles. */
export const BOOKING_LEVELS = [
  { id: 'none', label: 'Không dùng', rights: booking('none', false, false) },
  { id: 'own-view', label: 'Chỉ xem lịch được giao', rights: booking('assigned', false, false) },
  { id: 'own-handle', label: 'Tự xử lý lịch được giao', rights: booking('assigned', false, true) },
  { id: 'all-view', label: 'Xem mọi lịch, không sửa', rights: booking('all', false, false) },
  { id: 'all-manage', label: 'Điều phối mọi lịch', rights: booking('all', true, true) },
] as const;

export const DEAL_LEVELS = [
  { id: 'none', label: 'Không dùng', rights: deal('none', false) },
  { id: 'own-view', label: 'Chỉ xem giao dịch được giao', rights: deal('assigned', false) },
  { id: 'all-view', label: 'Xem mọi giao dịch, không sửa', rights: deal('all', false) },
  { id: 'all-manage', label: 'Xử lý mọi giao dịch', rights: deal('all', true) },
] as const;

function levelOf<R extends object>(levels: ReadonlyArray<{ id: string; rights: R }>, current: R) {
  return levels.find(({ rights }) => (Object.keys(rights) as (keyof R)[]).every((key) => rights[key] === current[key]))?.id || 'custom';
}
export const bookingLevelOf = (rights: BookingRights) => levelOf<BookingRights>(BOOKING_LEVELS, rights);
export const dealLevelOf = (rights: DealRights) => levelOf<DealRights>(DEAL_LEVELS, rights);
