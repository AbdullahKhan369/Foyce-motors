import { requireAdminApi } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { isUuid, jsonError, jsonOk, readJson } from '@/app/api/admin/_lib';

export const dynamic = 'force-dynamic';

const CAR_KEYS = [
  'title', 'make_id', 'model_id', 'version', 'year', 'price_gbp', 'deposit_percent', 'finance_available',
  'reg_number', 'mot_expiry', 'previous_owners', 'service_history', 'mileage_miles', 'fuel_type',
  'transmission', 'engine_cc', 'body_type', 'color', 'drive_type', 'doors', 'seats', 'features',
  'description', 'status',
] as const;

const IMAGE_KEYS = ['storage_path', 'thumb_path', 'url', 'thumb_url', 'position', 'is_cover'] as const;

type Obj = Record<string, unknown>;

function pick(source: unknown, keys: readonly string[]): Obj {
  const out: Obj = {};
  if (!source || typeof source !== 'object') return out;
  for (const key of keys) {
    if (key in (source as Obj)) out[key] = (source as Obj)[key];
  }
  return out;
}

/**
 * Admin-only car writes. The caller is verified as an active admin first, then the service role is used so a
 * missing or outdated row-level-security policy in the database can never block the admin panel.
 */
export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = (await readJson(request)) as Obj;
  const action = typeof body.action === 'string' ? body.action : '';
  const admin = createAdminClient();

  try {
    if (action === 'insert_car') {
      const id = String(body.id ?? '');
      const listerId = String(body.lister_id ?? '');
      if (!isUuid(id) || !isUuid(listerId)) return jsonError('Invalid car or owner.', 400);
      const { data: owner } = await admin.from('profiles').select('id').eq('id', listerId).maybeSingle();
      if (!owner) return jsonError('That owner no longer exists.', 400);
      const { error } = await admin.from('cars').insert({ id, lister_id: listerId, ...pick(body.row, CAR_KEYS) });
      if (error) return jsonError(error.message, 400);
      return jsonOk({ ok: true });
    }

    if (action === 'update_car') {
      const id = String(body.id ?? '');
      if (!isUuid(id)) return jsonError('Invalid car.', 400);
      const { data, error } = await admin.from('cars').update(pick(body.row, CAR_KEYS)).eq('id', id).select('id');
      if (error) return jsonError(error.message, 400);
      if (!data || data.length === 0) return jsonError('Car not found.', 404);
      return jsonOk({ ok: true });
    }

    if (action === 'insert_images') {
      const carId = String(body.car_id ?? '');
      if (!isUuid(carId) || !Array.isArray(body.rows)) return jsonError('Invalid request.', 400);
      const rows = (body.rows as unknown[]).map((r) => ({ car_id: carId, ...pick(r, IMAGE_KEYS) }));
      const { data, error } = await admin.from('car_images').insert(rows).select('id, storage_path');
      if (error) return jsonError(error.message, 400);
      return jsonOk({ rows: data ?? [] });
    }

    if (action === 'delete_images') {
      const ids = Array.isArray(body.ids) ? (body.ids as unknown[]).map(String).filter(isUuid) : [];
      if (ids.length === 0) return jsonOk({ ok: true });
      const { error } = await admin.from('car_images').delete().in('id', ids);
      if (error) return jsonError(error.message, 400);
      return jsonOk({ ok: true });
    }

    if (action === 'update_image') {
      const id = String(body.id ?? '');
      if (!isUuid(id)) return jsonError('Invalid image.', 400);
      const { error } = await admin.from('car_images').update(pick(body.row, ['position', 'is_cover'])).eq('id', id);
      if (error) return jsonError(error.message, 400);
      return jsonOk({ ok: true });
    }

    return jsonError('Unknown action.', 400);
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Something went wrong.', 500);
  }
}
