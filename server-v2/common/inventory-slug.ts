import { ConflictException } from '@nestjs/common';

export function inventorySlugConflict(error: unknown): never {
  const constraint = (error as { constraint?: string } | null)?.constraint;
  if (constraint === 'buildings_public_slug' || constraint === 'rooms_public_slug') {
    throw new ConflictException({ error: 'Slug hoặc mã đường dẫn này đã được sử dụng. Vui lòng chọn giá trị khác.' });
  }
  throw error;
}
