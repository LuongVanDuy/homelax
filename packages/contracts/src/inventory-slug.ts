import { z } from 'zod';

export const inventorySlugSchema = z.string().trim().max(160)
  .regex(/^(?:[a-z0-9]+(?:-[a-z0-9]+)*)?$/, 'Dùng chữ thường không dấu, số và dấu gạch ngang.')
  .refine(slug => !['map', 'search', 'stats'].includes(slug), 'Slug này dành riêng cho hệ thống.');
