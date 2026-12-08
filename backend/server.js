import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Load environment variables from backend/.env if not already set.
 */
function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnv();

const PORT = Number(process.env.PORT) || 5000;
const SUPABASE_URL = (process.env.SUPABASE_URL || '')
  .trim()
  .replace(/\/rest\/v1\/?$/i, '')
  .replace(/\/+$/, '');
const SUPABASE_ANON_KEY = (
  process.env.SUPABASE_ANON_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim();

function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

const EMAIL_REGEX = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;

/**
 * Safely trim and validate an email address without mutating valid characters
 * or logging PII/secrets.
 */
function validateEmail(rawEmail) {
  if (typeof rawEmail !== 'string') {
    return { valid: false, reason: 'missing_or_non_string', email: '' };
  }
  const trimmed = rawEmail.trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, reason: 'empty', email: '' };
  }
  if (trimmed.length > 254 || !EMAIL_REGEX.test(trimmed)) {
    return {
      valid: false,
      reason: 'invalid_format',
      email: '',
      meta: {
        length: trimmed.length,
        hasAt: trimmed.includes('@'),
        hasDomainDot: trimmed.includes('@') && trimmed.split('@')[1]?.includes('.'),
      },
    };
  }
  return { valid: true, email: trimmed };
}

/**
 * Call Supabase Auth or PostgREST safely without leaking server secrets.
 */
async function callSupabase(pathname, { method = 'GET', accessToken = '', body = null, extraHeaders = {} } = {}) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    ...extraHeaders,
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  if (body !== null) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${SUPABASE_URL}${pathname}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  return { ok: response.ok, status: response.status, data };
}

/**
 * Verify a Supabase JWT access token via Supabase Auth (/auth/v1/user).
 */
async function verifySupabaseAccessToken(req) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return { ok: false, status: 401, message: 'Missing Bearer access token.' };
  }

  const result = await callSupabase('/auth/v1/user', {
    method: 'GET',
    accessToken: token,
  });

  if (!result.ok || !result.data?.id) {
    return {
      ok: false,
      status: 401,
      message: result.data?.msg || result.data?.message || 'Invalid or expired customer access token.',
    };
  }

  return { ok: true, token, authUser: result.data };
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/') {
    return sendJson(res, 200, {
      status: 'ok',
      message: 'Rebin backend is running',
      health: '/health',
    });
  }

  if (req.method === 'GET' && (url.pathname === '/health' || url.pathname === '/api/health')) {
    return sendJson(res, 200, {
      status: 'ok',
      message: 'Rebin backend is running',
    });
  }

  if (req.method === 'POST' && url.pathname === '/api/auth/admin/login') {
    if (!isSupabaseConfigured()) {
      return sendJson(res, 503, {
        success: false,
        message: 'Supabase configuration is missing on the server.',
      });
    }

    try {
      const { email, password } = await readJsonBody(req);
      const emailCheck = validateEmail(email);
      const rawPassword = typeof password === 'string' ? password : '';

      if (!emailCheck.valid || !rawPassword) {
        return sendJson(res, 400, {
          success: false,
          message: 'Valid admin email and password are required.',
        });
      }

      const tokenRes = await callSupabase('/auth/v1/token?grant_type=password', {
        method: 'POST',
        body: { email: emailCheck.email, password: rawPassword },
      });

      if (!tokenRes.ok || !tokenRes.data?.access_token || !tokenRes.data?.user) {
        return sendJson(res, 401, {
          success: false,
          message: 'You are not an Admin!',
        });
      }

      const accessToken = tokenRes.data.access_token;
      const authUser = tokenRes.data.user;

      const profileRes = await callSupabase(
        `/rest/v1/profiles?id=eq.${encodeURIComponent(authUser.id)}&select=*`,
        { method: 'GET', accessToken }
      );
      const profileRow = Array.isArray(profileRes.data) ? profileRes.data[0] || null : null;

      if (profileRow?.role !== 'admin') {
        await callSupabase('/auth/v1/logout', { method: 'POST', accessToken });
        return sendJson(res, 403, {
          success: false,
          message: 'Access denied: Not an authorized Municipal Admin account.',
        });
      }

      return sendJson(res, 200, {
        success: true,
        message: 'You are an Admin, Sir!',
        token: accessToken,
        user: {
          id: authUser.id,
          email: profileRow.email || authUser.email,
          role: 'super_admin',
          name: profileRow.full_name || 'Municipal Admin',
          badge: 'RB-ADMIN',
          department: 'Rbin Municipal Administration',
        },
      });
    } catch (err) {
      const status = err?.message === 'Payload too large' ? 413 : 400;
      return sendJson(res, status, {
        success: false,
        message: err?.message === 'Payload too large' ? 'Request body too large.' : 'Invalid JSON request body.',
      });
    }
  }

  if (req.method === 'GET' && url.pathname === '/api/auth/admin/verify') {
    if (!isSupabaseConfigured()) {
      return sendJson(res, 503, {
        valid: false,
        message: 'Supabase configuration is missing on the server.',
      });
    }

    const verified = await verifySupabaseAccessToken(req);
    if (!verified.ok) {
      return sendJson(res, 401, {
        valid: false,
        message: verified.message,
      });
    }

    const { token, authUser } = verified;
    const profileRes = await callSupabase(
      `/rest/v1/profiles?id=eq.${encodeURIComponent(authUser.id)}&select=*`,
      { method: 'GET', accessToken: token }
    );
    const profileRow = Array.isArray(profileRes.data) ? profileRes.data[0] || null : null;

    if (profileRow?.role !== 'admin') {
      return sendJson(res, 403, {
        valid: false,
        message: 'Access denied: Admin role required.',
      });
    }

    return sendJson(res, 200, {
      valid: true,
      user: {
        id: authUser.id,
        email: profileRow.email || authUser.email,
        role: 'super_admin',
        name: profileRow.full_name || 'Municipal Admin',
        badge: 'RB-ADMIN',
        department: 'Rbin Municipal Administration',
      },
    });
  }

  if (req.method === 'POST' && url.pathname === '/api/auth/admin/logout') {
    if (isSupabaseConfigured()) {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (token) {
        await callSupabase('/auth/v1/logout', { method: 'POST', accessToken: token });
      }
    }
    return sendJson(res, 200, { success: true });
  }

  // ============================================================================
  // Phase 1: Customer Authentication & Profile Routes (Supabase Auth + RLS)
  // ============================================================================

  if (
    req.method === 'POST' &&
    (url.pathname === '/api/auth/customer/register' || url.pathname === '/api/customer/register')
  ) {
    if (!isSupabaseConfigured()) {
      return sendJson(res, 503, {
        success: false,
        message: 'Supabase configuration is missing on the server.',
      });
    }

    try {
      const body = await readJsonBody(req);
      const cleanName = typeof (body.full_name ?? body.name) === 'string' ? (body.full_name ?? body.name).trim() : '';
      const emailCheck = validateEmail(body.email);
      const password = typeof body.password === 'string' ? body.password : '';
      const cleanPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
      const cleanAddress = typeof body.address === 'string' ? body.address.trim() : '';

      if (!emailCheck.valid) {
        console.warn(
          '[Customer Register] Email validation failed:',
          emailCheck.reason,
          emailCheck.meta ? JSON.stringify(emailCheck.meta) : ''
        );
        return sendJson(res, 400, {
          success: false,
          message:
            emailCheck.reason === 'empty' || emailCheck.reason === 'missing_or_non_string'
              ? 'Email address is required.'
              : 'Please provide a valid email address.',
        });
      }

      const cleanEmail = emailCheck.email;

      if (!cleanName || !password || !cleanPhone || !cleanAddress) {
        return sendJson(res, 400, {
          success: false,
          message: 'Full name, email, password, phone, and address are required.',
        });
      }

      if (password.length < 6) {
        return sendJson(res, 400, {
          success: false,
          message: 'Password must be at least 6 characters long.',
        });
      }

      // Pass registration metadata to Supabase Auth; DB trigger creates profiles row automatically
      const signUpRes = await callSupabase('/auth/v1/signup', {
        method: 'POST',
        body: {
          email: cleanEmail,
          password,
          data: {
            full_name: cleanName,
            phone: cleanPhone,
            address: cleanAddress,
            role: 'customer',
          },
        },
      });

      if (!signUpRes.ok) {
        return sendJson(res, signUpRes.status >= 400 ? signUpRes.status : 400, {
          success: false,
          message:
            signUpRes.data?.msg ||
            signUpRes.data?.error_description ||
            signUpRes.data?.message ||
            'Unable to register customer account.',
        });
      }

      const authUser = signUpRes.data?.user || signUpRes.data;
      const hasSession = Boolean(signUpRes.data?.access_token);

      return sendJson(res, 201, {
        success: true,
        requiresEmailVerification: !hasSession,
        message: hasSession
          ? 'Customer account registered and signed in.'
          : 'Registration successful! Please check your email to confirm your account before signing in.',
        user: {
          id: authUser?.id || null,
          email: authUser?.email || cleanEmail,
          full_name: cleanName,
          phone: cleanPhone,
          address: cleanAddress,
          role: 'customer',
        },
        access_token: signUpRes.data?.access_token || null,
      });
    } catch (err) {
      const status = err?.message === 'Payload too large' ? 413 : 400;
      return sendJson(res, status, {
        success: false,
        message: err?.message === 'Payload too large' ? 'Request body too large.' : 'Invalid JSON request body.',
      });
    }
  }

  if (
    req.method === 'POST' &&
    (url.pathname === '/api/auth/customer/login' || url.pathname === '/api/customer/login')
  ) {
    if (!isSupabaseConfigured()) {
      return sendJson(res, 503, {
        success: false,
        message: 'Supabase configuration is missing on the server.',
      });
    }

    try {
      const body = await readJsonBody(req);
      const emailCheck = validateEmail(body.email);
      const password = typeof body.password === 'string' ? body.password : '';

      if (!emailCheck.valid) {
        console.warn(
          '[Customer Login] Email validation failed:',
          emailCheck.reason,
          emailCheck.meta ? JSON.stringify(emailCheck.meta) : ''
        );
        return sendJson(res, 400, {
          success: false,
          message:
            emailCheck.reason === 'empty' || emailCheck.reason === 'missing_or_non_string'
              ? 'Email address is required.'
              : 'Please provide a valid email address.',
        });
      }

      const email = emailCheck.email;

      if (!password) {
        return sendJson(res, 400, {
          success: false,
          message: 'Email and password are required.',
        });
      }

      const tokenRes = await callSupabase('/auth/v1/token?grant_type=password', {
        method: 'POST',
        body: { email, password },
      });

      if (!tokenRes.ok || !tokenRes.data?.access_token || !tokenRes.data?.user) {
        return sendJson(res, 401, {
          success: false,
          message:
            tokenRes.data?.error_description ||
            tokenRes.data?.msg ||
            tokenRes.data?.message ||
            'Invalid email or password.',
        });
      }

      const accessToken = tokenRes.data.access_token;
      const authUser = tokenRes.data.user;
      const meta = authUser.user_metadata || {};

      // Fetch profile row using the customer's own JWT (RLS enforced)
      const profileRes = await callSupabase(
        `/rest/v1/profiles?id=eq.${encodeURIComponent(authUser.id)}&select=*`,
        {
          method: 'GET',
          accessToken,
        }
      );

      const profileRow = Array.isArray(profileRes.data) ? profileRes.data[0] || null : null;

      return sendJson(res, 200, {
        success: true,
        message: 'Customer signed in successfully.',
        access_token: accessToken,
        refresh_token: tokenRes.data.refresh_token || null,
        expires_in: tokenRes.data.expires_in || null,
        user: {
          id: authUser.id,
          email: profileRow?.email || authUser.email || email,
          full_name: profileRow?.full_name || meta.full_name || email.split('@')[0],
          phone: profileRow?.phone || meta.phone || '',
          address: profileRow?.address || meta.address || '',
          role: 'customer',
          created_at: profileRow?.created_at || authUser.created_at || null,
        },
      });
    } catch (err) {
      const status = err?.message === 'Payload too large' ? 413 : 400;
      return sendJson(res, status, {
        success: false,
        message: err?.message === 'Payload too large' ? 'Request body too large.' : 'Invalid JSON request body.',
      });
    }
  }

  if (req.method === 'GET' && url.pathname === '/api/customer/profile') {
    if (!isSupabaseConfigured()) {
      return sendJson(res, 503, {
        success: false,
        message: 'Supabase configuration is missing on the server.',
      });
    }

    const verified = await verifySupabaseAccessToken(req);
    if (!verified.ok) {
      return sendJson(res, verified.status, {
        success: false,
        message: verified.message,
      });
    }

    const { token, authUser } = verified;
    const meta = authUser.user_metadata || {};

    const profileRes = await callSupabase(
      `/rest/v1/profiles?id=eq.${encodeURIComponent(authUser.id)}&select=*`,
      {
        method: 'GET',
        accessToken: token,
      }
    );

    if (!profileRes.ok) {
      return sendJson(res, profileRes.status >= 400 ? profileRes.status : 500, {
        success: false,
        message: profileRes.data?.message || 'Unable to fetch customer profile.',
      });
    }

    const profileRow = Array.isArray(profileRes.data) ? profileRes.data[0] || null : null;

    return sendJson(res, 200, {
      success: true,
      profile: {
        id: authUser.id,
        email: profileRow?.email || authUser.email || '',
        full_name: profileRow?.full_name || meta.full_name || '',
        phone: profileRow?.phone || meta.phone || '',
        address: profileRow?.address || meta.address || '',
        role: 'customer',
        created_at: profileRow?.created_at || authUser.created_at || null,
      },
    });
  }

  if (req.method === 'PUT' && url.pathname === '/api/customer/profile') {
    if (!isSupabaseConfigured()) {
      return sendJson(res, 503, {
        success: false,
        message: 'Supabase configuration is missing on the server.',
      });
    }

    const verified = await verifySupabaseAccessToken(req);
    if (!verified.ok) {
      return sendJson(res, verified.status, {
        success: false,
        message: verified.message,
      });
    }

    try {
      const body = await readJsonBody(req);
      const cleanName = typeof (body.full_name ?? body.name) === 'string' ? (body.full_name ?? body.name).trim() : '';
      const cleanPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
      const cleanAddress = typeof body.address === 'string' ? body.address.trim() : '';

      if (!cleanName || !cleanPhone || !cleanAddress) {
        return sendJson(res, 400, {
          success: false,
          message: 'Full name, phone, and address are required.',
        });
      }

      const { token, authUser } = verified;
      const updateRes = await callSupabase(
        `/rest/v1/profiles?id=eq.${encodeURIComponent(authUser.id)}`,
        {
          method: 'PATCH',
          accessToken: token,
          extraHeaders: { Prefer: 'return=representation' },
          body: {
            full_name: cleanName,
            phone: cleanPhone,
            address: cleanAddress,
          },
        }
      );

      if (!updateRes.ok) {
        return sendJson(res, updateRes.status >= 400 ? updateRes.status : 400, {
          success: false,
          message: updateRes.data?.message || 'Unable to update customer profile.',
        });
      }

      const updatedRow = Array.isArray(updateRes.data) ? updateRes.data[0] || null : null;

      return sendJson(res, 200, {
        success: true,
        message: 'Profile updated successfully.',
        profile: {
          id: authUser.id,
          email: updatedRow?.email || authUser.email || '',
          full_name: updatedRow?.full_name || cleanName,
          phone: updatedRow?.phone || cleanPhone,
          address: updatedRow?.address || cleanAddress,
          role: 'customer',
          created_at: updatedRow?.created_at || authUser.created_at || null,
        },
      });
    } catch (err) {
      const status = err?.message === 'Payload too large' ? 413 : 400;
      return sendJson(res, status, {
        success: false,
        message: err?.message === 'Payload too large' ? 'Request body too large.' : 'Invalid JSON request body.',
      });
    }
  }

  if (
    req.method === 'POST' &&
    (url.pathname === '/api/auth/customer/logout' || url.pathname === '/api/customer/logout')
  ) {
    if (isSupabaseConfigured()) {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (token) {
        await callSupabase('/auth/v1/logout', {
          method: 'POST',
          accessToken: token,
        });
      }
    }
    return sendJson(res, 200, {
      success: true,
      message: 'Signed out successfully.',
    });
  }

  return sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Rbin auth backend listening on http://localhost:${PORT}`);
});
