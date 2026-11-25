
const API_BASE_URL = "/api";

export function getToken() {
  return localStorage.getItem("canmate_admin_token");
}

export function saveToken(token) {
  localStorage.setItem("canmate_admin_token", token);
}

export function clearToken() {
  localStorage.removeItem("canmate_admin_token");
}


async function request(endpoint, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      clearToken();
    }

    throw new Error(result.message || "API request failed");
  }

  return result;
}


export async function adminLogin(email, password) {
  const result = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (result.user?.role !== "ADMIN") {
    throw new Error("Access denied. Admin account required.");
  }

  saveToken(result.token);
  return result.user;
}

export function getDashboard() {
  return request("/admin/dashboard");
}

export function getCustomers(page = 1, limit = 10, search = "") {
  const params = new URLSearchParams({ page, limit, search });
  return request(`/admin/customers?${params}`);
}

export function getProducts() {
  return request("/products");
}

export function getOrders() {
  return request("/admin/orders");
}

export function getPayments() {
  return request("/admin/payments");
}

export function getSalesReport(period = "monthly") {
  return request(`/admin/reports/sales?period=${period}`);
}

export function createProduct(productData) {
  return request("/products", {
    method: "POST",
    body: JSON.stringify(productData),
  });
}

export function updateProduct(id, productData) {
  return request(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(productData),
  });
}

export function deleteProduct(id) {
  return request(`/products/${id}`, {
    method: "DELETE",
  });
}

export function getAdminOrders(page = 1, limit = 10, status = "", search = "") {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    status,
    search,
  });

  return request(`/admin/orders?${params}`);
}

export function updateOrderStatus(id, status) {
  return request(`/admin/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function getAdminPayments(page = 1, limit = 10, status = "", method = "") {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    status,
    method,
  });

  return request(`/admin/payments?${params}`);
}

export function createPayment(paymentData) {
  return request("/admin/payments", {
    method: "POST",
    body: JSON.stringify(paymentData),
  });
}

export function updatePaymentStatus(id, status) {
  return request(`/admin/payments/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function getCurrentUser() {
  return request("/auth/me");
}

export function getAllFeedback() {
  return request("/admin/feedback");
}

/** Returns the SSE URL for the notification stream (used with EventSource) */
export function getNotificationStreamUrl() {
  // EventSource cannot set custom headers, so we rely on the shared
  // HttpOnly cookie that is sent automatically with same-origin requests.
  return `${API_BASE_URL}/admin/notifications/stream`;
}
