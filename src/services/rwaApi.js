/**
 * RWA Portal API Client
 * rest_apis  = https://bpm-backend-80wo.onrender.com  (auth, service-requests/complaints)
 * web_apis   = http://bpm.runasp.net                  (properties, RWA, agencies, settings)
 */

const REST_API_BASE = (
  import.meta.env.rest_apis ||
  import.meta.env.VITE_REST_APIS ||
  import.meta.env.VITE_API_URL ||
  ''
).replace(/\/+$/, '');

const WEB_API_BASE = (
  import.meta.env.web_apis ||
  import.meta.env.VITE_WEB_APIS ||
  ''
).replace(/\/+$/, '');

export function resolveMediaUrl(url = '') {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  if (url.startsWith('/') && WEB_API_BASE) {
    return `${WEB_API_BASE}${url}`;
  }
  return url;
}

const TOKEN_KEY = 'bee_rwa_access_token';
const REFRESH_TOKEN_KEY = 'bee_rwa_refresh_token';
const USER_KEY = 'bee_rwa_user';

// ─── Token helpers ─────────────────────────────────────────────────────────
export function getAccessToken() {
  try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
}
export function getRefreshToken() {
  try { return localStorage.getItem(REFRESH_TOKEN_KEY) || ''; } catch { return ''; }
}
export function setTokens({ accessToken, refreshToken } = {}) {
  try {
    if (accessToken) localStorage.setItem(TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } catch { /* ignore */ }
}
export function clearTokens() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch { /* ignore */ }
}
export function getStoredUser() {
  try {
    const s = localStorage.getItem(USER_KEY);
    return s ? JSON.parse(s) : null;
  } catch { return null; }
}
export function setStoredUser(user) {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  } catch { /* ignore */ }
}

// ─── Generic fetch helpers ────────────────────────────────────────────────
let inFlightRefresh = null;

async function attemptRefresh() {
  if (inFlightRefresh) return inFlightRefresh;
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearTokens();
    window.dispatchEvent(new CustomEvent('bee:auth-expired'));
    throw new Error('Session expired. Please sign in again.');
  }
  inFlightRefresh = (async () => {
    try {
      const res = await fetch(`${REST_API_BASE}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });
      const payload = await res.json().catch(() => ({}));
      const newToken = payload?.data?.accessToken || payload?.data?.token;
      if (!res.ok || !newToken) throw new Error('Token refresh failed.');
      setTokens({ accessToken: newToken, refreshToken: payload?.data?.refreshToken });
      return newToken;
    } catch (err) {
      clearTokens();
      window.dispatchEvent(new CustomEvent('bee:auth-expired'));
      throw err;
    } finally {
      inFlightRefresh = null;
    }
  })();
  return inFlightRefresh;
}

const inFlightGets = new Map();

function deriveCreatedMessage(url, payload) {
  const rawMsg =
    payload?.message ||
    payload?.data?.message ||
    payload?.data?.title ||
    '';
  if (rawMsg && typeof rawMsg === 'string' && rawMsg.trim() && rawMsg.trim().toLowerCase() !== 'success') {
    return rawMsg.trim();
  }
  const cleanPath = String(url || '').split('?')[0].toLowerCase();
  if (cleanPath.includes('/service-requests') || cleanPath.includes('/maintenance')) return 'Service request created successfully.';
  if (cleanPath.includes('/bookings')) return 'Facility booking created successfully.';
  if (cleanPath.includes('/announcements')) return 'Announcement created successfully.';
  if (cleanPath.includes('/residents')) return 'Resident registration created successfully.';
  if (cleanPath.includes('/properties') || cleanPath.includes('/blocks') || cleanPath.includes('/floors') || cleanPath.includes('/flats')) return 'Property record created successfully.';
  return 'Created successfully (201).';
}

function notifyCreated201(res, payload, url) {
  if (typeof window === 'undefined') return;
  if (res?.status !== 201 && Number(payload?.statusCode) !== 201) return;
  const message = deriveCreatedMessage(url, payload);
  window.dispatchEvent(
    new CustomEvent('bee:created-201', {
      detail: { message, status: res?.status || 201, url }
    })
  );
}

async function restFetch(path, options = {}, _retried = false) {
  if (!REST_API_BASE) throw new Error('REST API base URL is not configured.');
  const { method = 'GET', body, headers = {}, auth = true } = options;
  const upperMethod = String(method || 'GET').toUpperCase();

  const storedUser = getStoredUser();
  const reqHeaders = {
    'x-client-id': 'rwa-api-client',
    'x-client-secret': 'rwa_secret_2026',
    ...(storedUser?.role ? { 'x-user-role': storedUser.role } : {}),
    ...headers
  };
  let reqBody = body;
  if (body !== undefined && body !== null && !(body instanceof FormData)) {
    reqHeaders['Content-Type'] = 'application/json';
    reqBody = JSON.stringify(body);
  }
  let token = '';
  if (auth) {
    token = getAccessToken();
    if (token) reqHeaders.Authorization = `Bearer ${token}`;
  }

  const url = `${REST_API_BASE}${path}`;
  const dedupeKey = upperMethod === 'GET' && !_retried ? `REST:${url}:${token || 'anon'}` : '';
  if (dedupeKey && inFlightGets.has(dedupeKey)) {
    return inFlightGets.get(dedupeKey);
  }

  const exec = (async () => {
    const res = await fetch(url, {
      method: upperMethod,
      headers: reqHeaders,
      ...(reqBody !== undefined ? { body: reqBody } : {})
    });

    if (res.status === 401 && auth && !_retried && getRefreshToken()) {
      await attemptRefresh();
      return restFetch(path, options, true);
    }

    const text = await res.text();
    let payload = {};
    try { payload = text ? JSON.parse(text) : {}; } catch { payload = { message: text }; }

    if (!res.ok || payload?.success === false) {
      const msg = payload?.message || `Request failed (${res.status})`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    notifyCreated201(res, payload, url);
    return payload;
  })();

  if (dedupeKey) {
    inFlightGets.set(dedupeKey, exec);
    exec.finally(() => inFlightGets.delete(dedupeKey));
  }
  return exec;
}

async function webFetch(path, options = {}) {
  if (!WEB_API_BASE) throw new Error('Web API base URL is not configured.');
  const { method = 'GET', body, headers = {}, auth = true } = options;
  const upperMethod = String(method || 'GET').toUpperCase();

  const reqHeaders = { ...headers };
  let token = '';
  if (auth) {
    token = getAccessToken();
    if (token && !reqHeaders.Authorization) reqHeaders.Authorization = `Bearer ${token}`;
  }
  let reqBody = body;
  if (body !== undefined && body !== null && !(body instanceof FormData)) {
    reqHeaders['Content-Type'] = 'application/json';
    reqBody = JSON.stringify(body);
  }

  const url = `${WEB_API_BASE}${path}`;
  const dedupeKey = upperMethod === 'GET' ? `WEB:${url}:${token || 'anon'}` : '';
  if (dedupeKey && inFlightGets.has(dedupeKey)) {
    return inFlightGets.get(dedupeKey);
  }

  const exec = (async () => {
    const res = await fetch(url, {
      method: upperMethod,
      headers: reqHeaders,
      ...(reqBody !== undefined ? { body: reqBody } : {})
    });

    const text = await res.text();
    let payload = {};
    try { payload = text ? JSON.parse(text) : {}; } catch { payload = { message: text }; }

    if (!res.ok || payload?.success === false) {
      const msg = payload?.message || `Web API error (${res.status})`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    notifyCreated201(res, payload, url);
    return payload;
  })();

  if (dedupeKey) {
    inFlightGets.set(dedupeKey, exec);
    exec.finally(() => inFlightGets.delete(dedupeKey));
  }
  return exec;
}

function genIdempotencyKey(prefix = 'rwa') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// ─── API surface ─────────────────────────────────────────────────────────────
export const rwaApi = {
  REST_API_BASE,
  WEB_API_BASE,
  getAccessToken,
  clearTokens,
  getStoredUser,
  setStoredUser,

  // ── Auth (SQL Web API /api/Auth/*) ───────────────────────────────────────
  async login(identifier, password) {
    let payload;
    try {
      payload = await webFetch('/api/Auth/login', {
        method: 'POST',
        body: { username: identifier, password },
        auth: false
      });
    } catch (err) {
      if (err?.status === 401) {
        throw new Error('Incorrect email or password');
      }
      throw err;
    }
    const data = payload?.data ?? payload ?? {};
    const accessToken = data.accessToken || data.token || data.user?.token;
    if (!accessToken) throw new Error('No access token returned from login.');
    setTokens({ accessToken, refreshToken: data.refreshToken });
    if (data.user) setStoredUser(data.user);
    return data;
  },

  async getMe() {
    const payload = await webFetch('/api/Auth/me');
    return payload?.data ?? payload;
  },

  async changePassword({ currentPassword, newPassword, confirmPassword }) {
    const payload = await webFetch('/api/Auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword, confirmPassword }
    });
    return payload?.data ?? payload;
  },

  async logout() {
    try {
      if (getAccessToken()) await restFetch('/api/v1/auth/logout', { method: 'POST', body: {} });
    } catch { /* ignore */ } finally {
      clearTokens();
    }
  },

  // ── Service Requests (complaints) ─────────────────────────────────────────
  async getServiceRequests(page = 1, limit = 10) {
    const fetchPage = async (p) => {
      const payload = await restFetch(`/api/v1/service-requests?page=${p}&limit=${limit}`);
      const data = payload?.data ?? payload ?? {};
      const items = Array.isArray(data) ? data : (data.items || data.requests || []);
      const pagination = payload?.meta?.pagination || data?.pagination || null;
      return { items, pagination };
    };
    const first = await fetchPage(page);
    const totalPages = Math.min(Number(first.pagination?.totalPages || 1), 20);
    if (!first.pagination?.hasNext || totalPages <= page) {
      return first.items;
    }
    const restPages = await Promise.all(
      Array.from({ length: totalPages - page }, (_, idx) => fetchPage(page + idx + 1))
    );
    return [first.items, ...restPages.map((r) => r.items)].flat();
  },

  async getServiceRequestById(id) {
    const payload = await restFetch(`/api/v1/service-requests/${encodeURIComponent(id)}`);
    return payload?.data ?? payload;
  },

  async createComplaint(body) {
    const idKey = genIdempotencyKey('rwa-complaint');
    const sourceRequestId = body.sourceRequestId || `RWA-CMP-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const locationObj = typeof body.location === 'string'
      ? {
          towerName: body.tower || body.apartment || '',
          floor: body.floor || '',
          placeName: body.placeName || body.location,
          commonAreaType: body.commonAreaDetail || '',
          description: body.location
        }
      : (body.location || {});

    const storedUser = getStoredUser();
    const requestBody = {
      sourceRequestId,
      ...(body.propertyId ? { propertyId: String(body.propertyId) } : {}),
      apartmentName: body.apartmentName || body.apartment || '',
      location: locationObj,
      category: body.category,
      title: body.title,
      description: body.description ?? '',
      priority: body.priority || 'Normal',
      complaintScope: body.complaintScope || (body.apartment === 'Common Area' ? 'Common Area' : 'Common Area'),
      submittedById: String(body.submittedById || storedUser?.userId || storedUser?.id || 'RWA-PORTAL'),
      submittedByRole: body.submittedByRole || storedUser?.role || 'RWA_PRESIDENT',
      attachments: Array.isArray(body.attachments) ? body.attachments : []
    };

    const payload = await restFetch('/api/v1/integrations/rwa/complaints', {
      method: 'POST',
      headers: {
        'Idempotency-Key': idKey
      },
      body: requestBody
    });
    return payload?.data ?? payload;
  },

  async resolveServiceRequest(id, body = {}) {
    const payload = await restFetch(`/api/v1/service-requests/${encodeURIComponent(id)}/resolve`, {
      method: 'POST', body
    });
    return payload?.data ?? payload;
  },

  async approveServiceRequest(id, body = {}) {
    const payload = await restFetch(`/api/v1/service-requests/${encodeURIComponent(id)}/approve`, {
      method: 'POST', body
    });
    return payload?.data ?? payload;
  },

  async rejectServiceRequest(id, body = {}) {
    const payload = await restFetch(`/api/v1/service-requests/${encodeURIComponent(id)}/reject`, {
      method: 'POST', body
    });
    return payload?.data ?? payload;
  },

  async closeServiceRequest(id, body = {}) {
    const payload = await restFetch(`/api/v1/service-requests/${encodeURIComponent(id)}/close`, {
      method: 'POST', body
    });
    return payload?.data ?? payload;
  },

  async reopenServiceRequest(id, body = {}) {
    const payload = await restFetch(`/api/v1/service-requests/${encodeURIComponent(id)}/reopen`, {
      method: 'POST', body
    });
    return payload?.data ?? payload;
  },

  async getMaintenanceRequests(params = {}) {
    const page = Number(params.page || 1);
    const pageSize = Number(params.pageSize || 10);
    const fetchPage = async (p) => {
      const q = new URLSearchParams({ ...params, page: String(p), pageSize: String(pageSize) }).toString();
      const payload = await webFetch(`/api/Maintenance?${q}`, { auth: false });
      const data = payload?.data ?? payload ?? {};
      const items = Array.isArray(data) ? data : (data.items || []);
      const totalPages = Math.min(Number(data?.totalPages || 1), 20);
      return { items, totalPages };
    };
    const first = await fetchPage(page);
    if (first.totalPages <= page) return first.items;
    const restPages = await Promise.all(
      Array.from({ length: first.totalPages - page }, (_, idx) => fetchPage(page + idx + 1))
    );
    return [first.items, ...restPages.map((r) => r.items)].flat();
  },

  async updateMaintenanceStatus(id, status) {
    const payload = await webFetch(`/api/Maintenance/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status }
    });
    return payload?.data ?? payload;
  },

  // ── Properties / RWA / Agencies (web_apis) ────────────────────────────────
  async getProperties(params = {}) {
    const q = new URLSearchParams(params).toString();
    const payload = await webFetch(`/api/Property${q ? `?${q}` : ''}`);
    const data = payload?.data ?? payload ?? {};
    return Array.isArray(data) ? data : (data.items || []);
  },

  async getPropertyById(id) {
    const payload = await webFetch(`/api/Property/${encodeURIComponent(id)}`);
    return payload?.data ?? payload;
  },

  async getPropertyRwa(propertyId) {
    const payload = await webFetch(`/api/Property/${encodeURIComponent(propertyId)}/rwa`);
    return payload?.data ?? payload;
  },

  async addRwaCommitteeMember(propertyId, body) {
    const payload = await webFetch(`/api/Property/${encodeURIComponent(propertyId)}/rwa/committee`, {
      method: 'POST',
      body
    });
    return payload?.data ?? payload;
  },

  async updateRwaCommitteeMember(propertyId, memberId, body) {
    const payload = await webFetch(`/api/Property/${encodeURIComponent(propertyId)}/rwa/committee/${encodeURIComponent(memberId)}`, {
      method: 'PUT',
      body
    });
    return payload?.data ?? payload;
  },

  async getPropertyBlocks(propertyId) {
    const payload = await webFetch(`/api/Property/${encodeURIComponent(propertyId)}/blocks`);
    const data = payload?.data ?? payload ?? {};
    return Array.isArray(data) ? data : (data.items || []);
  },

  async getAgencies(params = {}) {
    const q = new URLSearchParams(params).toString();
    const payload = await webFetch(`/api/Agency${q ? `?${q}` : ''}`);
    const data = payload?.data ?? payload ?? {};
    return Array.isArray(data) ? data : (data.items || []);
  },

  async getAgencyById(id) {
    const payload = await webFetch(`/api/Agency/${encodeURIComponent(id)}`);
    return payload?.data ?? payload;
  },

  async getSecurityDeployments(params = {}) {
    const q = new URLSearchParams(params).toString();
    const payload = await webFetch(`/api/Security/deployments${q ? `?${q}` : ''}`);
    const data = payload?.data ?? payload ?? {};
    return Array.isArray(data) ? data : (data.items || []);
  },

  async getDashboardMetrics() {
    const payload = await webFetch('/api/Dashboard/metrics');
    return payload?.data ?? payload;
  },

  async getResidents(propertyId) {
    const path = propertyId
      ? `/api/Property/${encodeURIComponent(propertyId)}/residents`
      : '/api/Property/residents';
    const payload = await webFetch(path);
    const data = payload?.data ?? payload ?? [];
    return Array.isArray(data) ? data : [];
  },

  async getFacilities(communityId) {
    const q = communityId ? `?communityId=${encodeURIComponent(communityId)}` : '';
    const payload = await webFetch(`/api/Community/amenities${q}`);
    const data = payload?.data ?? payload ?? [];
    return Array.isArray(data) ? data : [];
  },

  async getBookings(propertyId) {
    const q = propertyId ? `?propertyId=${encodeURIComponent(propertyId)}` : '';
    const payload = await webFetch(`/api/Community/bookings${q}`);
    const data = payload?.data ?? payload ?? [];
    return Array.isArray(data) ? data : [];
  },

  async createBooking(body) {
    const payload = await webFetch('/api/Community/bookings', { method: 'POST', body });
    return payload?.data ?? payload;
  },

  async updateBooking(id, body) {
    const payload = await webFetch(`/api/Community/bookings/${encodeURIComponent(id)}`, { method: 'PATCH', body });
    return payload?.data ?? payload;
  },

  async getAnnouncements(propertyId, { includeUnpublished = false } = {}) {
    const params = new URLSearchParams();
    if (propertyId) params.set('propertyId', propertyId);
    if (includeUnpublished) params.set('includeUnpublished', 'true');
    const q = params.toString();
    const payload = await webFetch(`/api/Community/announcements${q ? `?${q}` : ''}`);
    const data = payload?.data ?? payload ?? [];
    return Array.isArray(data) ? data : [];
  },

  async createAnnouncement(body) {
    const payload = await webFetch('/api/Community/announcements', { method: 'POST', body });
    return payload?.data ?? payload;
  },

  async updateAnnouncement(id, body) {
    const payload = await webFetch(`/api/Community/announcements/${encodeURIComponent(id)}`, { method: 'PUT', body });
    return payload?.data ?? payload;
  },

  async publishAnnouncementNow(id) {
    const payload = await webFetch(`/api/Community/announcements/${encodeURIComponent(id)}/publish`, { method: 'POST' });
    return payload?.data ?? payload;
  },

  async deleteAnnouncement(id) {
    const payload = await webFetch(`/api/Community/announcements/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return payload?.data ?? payload;
  },

  async getNotifications(propertyId) {
    const q = propertyId ? `&propertyId=${encodeURIComponent(propertyId)}` : '';
    const payload = await webFetch(`/api/Auth/notifications?targetPortal=RWA${q}`);
    const data = payload?.data ?? payload ?? [];
    return Array.isArray(data) ? data : [];
  },

  async createNotification(body) {
    const payload = await webFetch('/api/Auth/notifications', { method: 'POST', body });
    return payload?.data ?? payload;
  },

  async getMaintenanceDues(propertyId) {
    const path = propertyId
      ? `/api/Property/${encodeURIComponent(propertyId)}/dues`
      : '/api/Property/dues';
    const payload = await webFetch(path);
    const data = payload?.data ?? payload ?? [];
    return Array.isArray(data) ? data : [];
  },

  async getFinanceSummary(propertyId) {
    const path = propertyId
      ? `/api/Property/${encodeURIComponent(propertyId)}/finance-summary`
      : '/api/Property/finance-summary';
    const payload = await webFetch(path);
    return payload?.data ?? payload;
  },

  async payMaintenanceDue(dueId, body = {}) {
    const payload = await webFetch(`/api/Property/dues/${encodeURIComponent(dueId)}/pay`, { method: 'PATCH', body });
    return payload?.data ?? payload;
  },

  async getRegistrationRequests(propertyId) {
    const path = propertyId
      ? `/api/Property/${encodeURIComponent(propertyId)}/registrations`
      : '/api/Property/registrations';
    const payload = await webFetch(path);
    const data = payload?.data ?? payload ?? [];
    return Array.isArray(data) ? data : [];
  },

  async createRegistrationRequest(propertyId, body) {
    const path = propertyId
      ? `/api/Property/${encodeURIComponent(propertyId)}/registrations`
      : '/api/Property/registrations';
    const payload = await webFetch(path, { method: 'POST', body });
    return payload?.data ?? payload;
  },

  async reviewRegistrationRequest(regId, body) {
    const payload = await webFetch(`/api/Property/registrations/${encodeURIComponent(regId)}/review`, { method: 'PATCH', body });
    return payload?.data ?? payload;
  },

  async getFlatTenancies(propertyId, status) {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    const q = params.toString() ? `?${params.toString()}` : '';
    const path = propertyId
      ? `/api/Property/${encodeURIComponent(propertyId)}/tenancies${q}`
      : `/api/Property/tenancies${q}`;
    const payload = await webFetch(path);
    const data = payload?.data ?? payload ?? [];
    return Array.isArray(data) ? data : [];
  },

  async reviewFlatTenancy(tenancyId, body) {
    const payload = await webFetch(`/api/Property/tenancies/${encodeURIComponent(tenancyId)}/review`, { method: 'PATCH', body });
    return payload?.data ?? payload;
  },

  async getGovernanceMembers(agencyId) {
    const path = agencyId
      ? `/api/Agency/${encodeURIComponent(agencyId)}/governance`
      : '/api/Agency/governance';
    const payload = await webFetch(path);
    const data = payload?.data ?? payload ?? [];
    return Array.isArray(data) ? data : [];
  },

  async saveGovernanceMember(body) {
    const payload = await webFetch('/api/Agency/governance', { method: 'POST', body });
    return payload?.data ?? payload;
  },

  async deleteGovernanceMember(memberId) {
    const payload = await webFetch(`/api/Agency/governance/${encodeURIComponent(memberId)}`, { method: 'DELETE' });
    return payload?.data ?? payload;
  },

  async getPortalUsers() {
    const payload = await webFetch('/api/Portal/users');
    const data = payload?.data ?? payload ?? [];
    return Array.isArray(data) ? data : [];
  },

  async getServiceCategories(status = 'Active') {
    const q = status ? `?status=${encodeURIComponent(status)}` : '';
    const payload = await webFetch(`/api/Settings/categories${q}`, { auth: false });
    const data = payload?.data ?? payload ?? [];
    return Array.isArray(data) ? data : [];
  },

  async getIssueCategories(status = 'Active') {
    const q = status ? `?status=${encodeURIComponent(status)}` : '';
    const payload = await webFetch(`/api/Settings/issue-categories${q}`, { auth: false });
    const data = payload?.data ?? payload ?? [];
    return Array.isArray(data) ? data : [];
  },

  // ── File Upload ───────────────────────────────────────────────────────────
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    const payload = await webFetch('/api/Upload', { method: 'POST', body: formData });
    const data = payload?.data ?? payload;
    if (data && typeof data === 'object') {
      const rawUrl = data.url || data.fileUrl || data.path || '';
      if (rawUrl) {
        return { ...data, url: resolveMediaUrl(rawUrl) };
      }
    }
    return data;
  }
};

export default rwaApi;
