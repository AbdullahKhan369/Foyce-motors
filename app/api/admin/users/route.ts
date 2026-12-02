import { requireAdminApi } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { generatePassword } from '@/lib/utils';
import type { Profile } from '@/types/database';
import { createUserSchema, firstZodMessage, isDuplicateEmailError, jsonError, jsonOk, readJson } from '../_lib';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const parsed = createUserSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(firstZodMessage(parsed.error), 400);

  const { role, email, full_name, phone } = parsed.data;
  const city = parsed.data.city ?? '';
  const password = parsed.data.password ?? generatePassword();

  try {
    const admin = createAdminClient();

    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name, phone },
      app_metadata: { role },
    });

    if (createError || !created?.user) {
      if (createError && isDuplicateEmailError(createError)) {
        return jsonError('A user with this email already exists.', 409);
      }
      const weakPassword = createError?.status === 422;
      return jsonError(
        weakPassword ? createError.message : 'Could not create the user. Please try again.',
        weakPassword ? 400 : 500,
      );
    }

    const userId = created.user.id;

    // The signup trigger normally creates the profile row; upsert so it also works if the trigger is missing.
    const { data: profile, error: profileError } = await admin
      .from('profiles')
      .upsert(
        { id: userId, role, full_name, email, phone, city, is_active: true },
        { onConflict: 'id' },
      )
      .select('*')
      .single();

    if (profileError || !profile) {
      console.error('[create user] profile step failed:', profileError);
      await admin.auth.admin.deleteUser(userId);
      return jsonError(
        `Could not finish creating the user. Nothing was saved. (${profileError?.message ?? 'no profile row'})`,
        500,
      );
    }

    return jsonOk({ user: profile as Profile, password }, 201);
  } catch (err) {
    console.error('[create user] failed:', err);
    return jsonError(`Something went wrong. (${err instanceof Error ? err.message : 'unknown error'})`, 500);
  }
}
