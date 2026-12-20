import { auth } from './firebase';

/**
 * Small wrapper around fetch():
 *  - adds the Firebase token as "Authorization: Bearer ..." when the user is logged in
 *  - turns error answers from Spring Boot into a JavaScript Error with a readable message
 */
async function request(method, path, body) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const user = auth?.currentUser;
  if (user) headers.Authorization = `Bearer ${await user.getIdToken()}`;

  let res;
  try {
    res = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) {
    const error = new Error(
      data?.message ||
        (res.status === 401 ? 'Please log in first.' :
         res.status === 403 ? 'You do not have permission for this.' :
         res.status >= 500 ? 'Server problem. Is the backend running?' : `Request failed (${res.status})`),
    );
    error.status = res.status;
    error.fieldErrors = data?.fieldErrors || {};
    throw error;
  }
  return data;
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
};

const money = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });
export const formatPrice = (value) => money.format(Number(value));
export const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
