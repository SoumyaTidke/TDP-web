// The browser calls /api/v1/... on its own address. Vite forwards it to Flask (see vite.config.js).
let csrf = null;

export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

async function raw(method, path, body) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET" && csrf) headers["X-CSRF-Token"] = csrf;

  let res;
  try {
    res = await fetch(`/api/v1${path}`, {
      method,
      headers,
      credentials: "same-origin",
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    throw new ApiError("Cannot reach the server. Check that it is running.", 0);
  }

  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }
  if (data && data.csrf) csrf = data.csrf;
  return { res, data };
}

async function request(method, path, body) {
  // Changing requests need the CSRF token, which GET /me hands out
  if (method !== "GET" && !csrf) await raw("GET", "/me");

  let { res, data } = await raw(method, path, body);
  if (res.status === 403 && data && String(data.error).includes("CSRF")) {
    await raw("GET", "/me");
    ({ res, data } = await raw(method, path, body));
  }
  if (!res.ok) {
    throw new ApiError((data && data.error) || "Something went wrong", res.status, data && data.fields);
  }
  return data;
}

export const api = {
  get: (path) => request("GET", path),
  post: (path, body = {}) => request("POST", path, body),
  put: (path, body = {}) => request("PUT", path, body),
  patch: (path, body = {}) => request("PATCH", path, body),
  delete: (path, body) => request("DELETE", path, body),
};