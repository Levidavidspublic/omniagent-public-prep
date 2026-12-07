import {
  assertCanListActive,
  assertCanReadUser,
  assertCanRemove,
  assertCanSetUserType,
  assertCanUpdateProfile,
  optionalFullName,
  type Profile,
  type ProfilesRow,
  profileFromRow,
} from '@app/backend';
import {
  createMobileClient,
  readStoredAccessToken,
  refreshStoredSession,
} from './client';

export type DataError =
  | 'not_configured'
  | 'not_authenticated'
  | 'forbidden'
  | 'invalid'
  | 'rate_limited'
  | 'unavailable';

export type DataResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: DataError };

const PROFILE_COLUMNS =
  'id, email, email_verified, full_name, role, user_type, is_active, created_at, updated_at';

type SessionUser = {
  id?: string;
  email?: string | null;
  emailVerified?: boolean | null;
  email_verified?: boolean | null;
};

function fail(error: DataError): DataResult<never> {
  return { ok: false, error };
}

function isRow(value: unknown): value is ProfilesRow {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const row = value as ProfilesRow;
  return (
    typeof row.id === 'string' &&
    typeof row.email === 'string' &&
    (row.role === 'admin' || row.role === 'user') &&
    (row.user_type === 'free' || row.user_type === 'paid') &&
    typeof row.is_active === 'boolean'
  );
}

function upstreamFailure(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const record = error as { statusCode?: unknown; error?: unknown };
  const code = record.error;
  const status = record.statusCode;
  if (
    code === 'REQUEST_TIMEOUT' ||
    code === 'NETWORK_ERROR' ||
    code === 'UNEXPECTED_ERROR' ||
    code === 'PARSE_ERROR'
  ) {
    return true;
  }
  return (
    typeof status === 'number' &&
    (status === 0 || status === 408 || status >= 500)
  );
}

async function authed() {
  let token = await readStoredAccessToken();
  if (!token) {
    const initialRefresh = await refreshStoredSession();
    if (initialRefresh.status === 'unavailable') {
      return 'unavailable' as const;
    }
    if (initialRefresh.status === 'refreshed') {
      token = initialRefresh.accessToken;
    }
  }
  const client = createMobileClient(token);
  if (!client) {
    return 'not_configured' as const;
  }
  if (!token) {
    return 'not_authenticated' as const;
  }
  try {
    const session = await client.auth.getCurrentUser();
    if (session.error && upstreamFailure(session.error)) {
      return 'unavailable' as const;
    }
    if (!session.error && session.data?.user?.id) {
      return { client, user: session.data.user as SessionUser };
    }
    const refreshed = await refreshStoredSession();
    if (refreshed.status === 'unavailable') {
      return 'unavailable' as const;
    }
    if (refreshed.status === 'rejected') {
      return 'not_authenticated' as const;
    }
    const retry = createMobileClient(refreshed.accessToken);
    if (!retry) {
      return 'not_configured' as const;
    }
    const again = await retry.auth.getCurrentUser();
    if (again.error && upstreamFailure(again.error)) {
      return 'unavailable' as const;
    }
    if (!again.data?.user?.id) {
      return 'not_authenticated' as const;
    }
    return { client: retry, user: again.data.user as SessionUser };
  } catch {
    return 'unavailable' as const;
  }
}

async function ownProfile(
  client: NonNullable<ReturnType<typeof createMobileClient>>,
  id: string
): Promise<DataResult<Profile | null>> {
  const result = await client.database
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (result.error) {
    return fail('unavailable');
  }
  return {
    ok: true,
    data: isRow(result.data) ? profileFromRow(result.data) : null,
  };
}

export async function loadCurrentProfile(): Promise<
  DataResult<Profile | null> & { signedIn?: boolean }
> {
  const session = await authed();
  if (typeof session === 'string') {
    if (session === 'not_authenticated' || session === 'not_configured') {
      return { ok: true, data: null, signedIn: false };
    }
    return fail(session);
  }
  const profile = await ownProfile(session.client, session.user.id ?? '');
  if (!profile.ok) {
    return profile;
  }
  return { ok: true, data: profile.data, signedIn: true };
}

export async function ensureOwnProfile(
  fullName?: string
): Promise<DataResult<Profile>> {
  const name = optionalFullName(fullName);
  if (name === 'invalid') {
    return fail('invalid');
  }
  const session = await authed();
  if (typeof session === 'string') {
    return fail(session);
  }
  const id = session.user.id;
  const email = session.user.email?.trim() ?? '';
  if (!id || !email) {
    return fail('not_authenticated');
  }
  const existing = await ownProfile(session.client, id);
  if (!existing.ok) {
    return existing;
  }
  if (existing.data) {
    return { ok: true, data: existing.data };
  }
  const inserted = await session.client.database
    .from('profiles')
    .insert([
      {
        id,
        full_name: name,
        role: 'user',
        user_type: 'free',
        is_active: true,
      },
    ])
    .select(PROFILE_COLUMNS)
    .maybeSingle();
  if (inserted.error || !isRow(inserted.data)) {
    return fail('unavailable');
  }
  return { ok: true, data: profileFromRow(inserted.data) };
}

export async function getById(
  userId: string
): Promise<DataResult<Profile | null>> {
  const session = await authed();
  if (typeof session === 'string') {
    return fail(session);
  }
  const own = await ownProfile(session.client, session.user.id ?? '');
  if (!own.ok || !own.data) {
    return fail('not_authenticated');
  }
  const access = assertCanReadUser(
    { id: own.data.id, role: own.data.role },
    userId
  );
  if (access !== 'ok') {
    return fail(access);
  }
  if (userId === own.data.id) {
    return own;
  }
  const result = await session.client.database
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle();
  if (result.error) {
    return fail('unavailable');
  }
  return {
    ok: true,
    data: isRow(result.data) ? profileFromRow(result.data) : null,
  };
}

export async function listActive(): Promise<DataResult<Profile[]>> {
  const session = await authed();
  if (typeof session === 'string') {
    return fail(session);
  }
  const own = await ownProfile(session.client, session.user.id ?? '');
  if (!own.ok || !own.data) {
    return fail('not_authenticated');
  }
  const access = assertCanListActive({ id: own.data.id, role: own.data.role });
  if (access !== 'ok') {
    return fail(access);
  }
  const result = await session.client.database
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('is_active', true)
    .order('created_at', { ascending: true })
    .limit(200);
  if (result.error || !Array.isArray(result.data)) {
    return fail('unavailable');
  }
  return { ok: true, data: result.data.filter(isRow).map(profileFromRow) };
}

export async function updateProfile(input: {
  userId: string;
  fullName: string;
}): Promise<DataResult<Profile>> {
  const session = await authed();
  if (typeof session === 'string') {
    return fail(session);
  }
  const own = await ownProfile(session.client, session.user.id ?? '');
  if (!own.ok || !own.data) {
    return fail('not_authenticated');
  }
  const access = assertCanUpdateProfile(
    { id: own.data.id, role: own.data.role },
    input.userId,
    input.fullName
  );
  if (!access.ok) {
    return fail(access.error);
  }
  const result = await session.client.database
    .from('profiles')
    .update({ full_name: access.fullName })
    .eq('id', own.data.id)
    .select(PROFILE_COLUMNS)
    .maybeSingle();
  if (result.error || !isRow(result.data)) {
    return fail('unavailable');
  }
  return { ok: true, data: profileFromRow(result.data) };
}

export async function removeUser(
  userId: string
): Promise<DataResult<{ deleted: boolean }>> {
  const session = await authed();
  if (typeof session === 'string') {
    return fail(session);
  }
  const own = await ownProfile(session.client, session.user.id ?? '');
  if (!own.ok || !own.data) {
    return fail('not_authenticated');
  }
  const access = assertCanRemove(
    { id: own.data.id, role: own.data.role },
    userId
  );
  if (access !== 'ok') {
    return fail(access);
  }
  const removed = await session.client.database
    .from('profiles')
    .delete()
    .eq('id', userId)
    .select('id');
  if (removed.error) {
    return fail('unavailable');
  }
  return {
    ok: true,
    data: { deleted: Array.isArray(removed.data) && removed.data.length > 0 },
  };
}

export async function updateUserType(): Promise<DataResult<never>> {
  const session = await authed();
  if (typeof session === 'string') {
    return fail(session);
  }
  const own = await ownProfile(session.client, session.user.id ?? '');
  if (!own.ok || !own.data) {
    return fail('not_authenticated');
  }
  return fail(assertCanSetUserType({ id: own.data.id, role: own.data.role }));
}

export async function deleteMyAccount(): Promise<
  DataResult<{ alreadyDeleted: boolean; message: string }>
> {
  // The login is deleted with the server key. The phone app does not have that key,
  // so it must not remove the profile and call the account gone.
  return fail('unavailable');
}
