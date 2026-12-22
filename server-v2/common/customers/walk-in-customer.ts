import crypto from 'crypto';
import type { PoolClient } from 'pg';
import { normalizeAccountPhone, type WalkInCustomer } from '@tinyhouse/contracts';

/**
 * Staff type a caller's name and phone while booking or creating a deal. An existing profile with the
 * same phone is reused, so one person never ends up with two histories.
 */
export async function findOrCreateWalkInCustomer(client: PoolClient, input: WalkInCustomer) {
  const phone = normalizeAccountPhone(input.phone);
  await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [`customer-phone:${phone}`]);
  const existing = await client.query<{ id: string }>(
    `SELECT id FROM customers
     WHERE archived_at IS NULL
       AND regexp_replace(regexp_replace(COALESCE(phone, ''), '\\D', '', 'g'), '^84', '0')
         = regexp_replace(regexp_replace($1, '\\D', '', 'g'), '^84', '0')
     ORDER BY (lower(btrim(name)) = lower($2)) DESC, created_at ASC
     LIMIT 1`,
    [phone, input.name],
  );
  if (existing.rows[0]) return existing.rows[0].id;

  const id = `cust_${crypto.randomUUID()}`;
  await client.query(
    `INSERT INTO customers (
       id, name, phone, email, address, notes, source_type, source_channel, source_recorded_at, created_at, updated_at
     ) VALUES ($1,$2,$3,'','','','other','Nhân viên nhập',NOW(),NOW(),NOW())`,
    [id, input.name, phone],
  );
  return id;
}
