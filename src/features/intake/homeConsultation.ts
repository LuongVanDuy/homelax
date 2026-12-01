import { z } from 'zod';
import { publicIntakeFormSchema, type PublicIntakeValues } from './publicIntake';

export const consultationNeeds = {
  rent: 'Thuê phòng', fitout: 'Lấp phòng', management: 'Quản lý vận hành', collaborator: 'Tư vấn CTV',
} as const;

/** CTV registration groups from the 2026-11-21 partner page design. */
export const collaboratorGroups = {
  individual: 'Cá nhân/sinh viên', broker: 'Môi giới', community: 'Admin cộng đồng', other: 'Khác',
} as const;

export const intakeFormFieldsSchema = publicIntakeFormSchema.extend({
  address: z.string().trim().max(320).default(''),
  consultationNeed: z.enum(['', 'rent', 'fitout', 'management', 'collaborator']).default(''),
  collaboratorGroup: z.enum(['', 'individual', 'broker', 'community', 'other']).default(''),
  channel: z.string().trim().max(200).default(''),
  consent: z.boolean().default(false),
});

export function intakeFormSchema(consultation: boolean, collaborator = false) {
  return intakeFormFieldsSchema.superRefine((value, context) => {
    if (collaborator && !value.consent) context.addIssue({ code: 'custom', path: ['consent'], message: 'Vui lòng đồng ý để Homelax liên hệ với bạn.' });
    if (!consultation) return;
    if (!value.address) context.addIssue({ code: 'custom', path: ['address'], message: 'Vui lòng nhập địa chỉ hoặc khu vực.' });
    if (!value.consultationNeed) context.addIssue({ code: 'custom', path: ['consultationNeed'], message: 'Vui lòng chọn nhu cầu.' });
    if (value.need.length > 3500) context.addIssue({ code: 'custom', path: ['need'], message: 'Ghi chú tối đa 3500 ký tự.' });
  });
}

export function consultationIntake(values: z.output<typeof intakeFormFieldsSchema>, consultation: boolean): PublicIntakeValues {
  const { address, consultationNeed, collaboratorGroup, channel, consent: _consent, ...base } = values;
  // CTV registration: the extra answers travel in the existing need text; no API/DB change.
  if (collaboratorGroup || channel) {
    const lines = [collaboratorGroup && `Nhóm CTV: ${collaboratorGroups[collaboratorGroup]}`, channel && `Kênh giới thiệu khách: ${channel}`, base.need && `Ghi chú: ${base.need}`];
    return { ...base, need: lines.filter(Boolean).join('\n') };
  }
  if (!consultation || !consultationNeed) return base;
  return {
    ...base,
    kind: consultationNeed === 'collaborator' ? 'collaborator_consultation'
      : consultationNeed === 'rent' ? 'general_contact' : 'landlord_consultation',
    need: `Nhu cầu: ${consultationNeeds[consultationNeed]}\nĐịa chỉ / khu vực: ${address}${base.need ? `\nGhi chú: ${base.need}` : ''}`,
  };
}
