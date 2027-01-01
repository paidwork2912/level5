import { apiRequest } from "./client";

const json = (body) => ({ method: "POST", body: JSON.stringify(body) });
const update = (method, body) => ({ method, body: JSON.stringify(body) });

export const publicApi = {
  getSchemes: () => apiRequest("schemes"),
  getLoans: () => apiRequest("loans"),
  getNotices: () => apiRequest("notices"),
  submitEnquiry: (fields) => apiRequest("enquiries", json(fields)),
};

export const adminApi = {
  login: (credentials) => apiRequest("admin/login", json(credentials)),
  logout: () => apiRequest("admin/logout", { method: "POST" }),
  overview: () => apiRequest("admin/overview"),
  notices: () => apiRequest("admin/notices"),
  createNotice: (notice) => apiRequest("admin/notices", json(notice)),
  updateNotice: (id, notice) => apiRequest(`admin/notices/${encodeURIComponent(id)}`, update("PUT", notice)),
  deleteNotice: (id) => apiRequest(`admin/notices/${encodeURIComponent(id)}`, { method: "DELETE" }),
  schemes: () => apiRequest("admin/schemes"),
  createScheme: (scheme) => apiRequest("admin/schemes", json(scheme)),
  updateScheme: (id, scheme) => apiRequest(`admin/schemes/${encodeURIComponent(id)}`, update("PUT", scheme)),
  setSchemeFeatured: (id, featuredOnHome) => apiRequest(`admin/schemes/${encodeURIComponent(id)}/home-feature`, update("PATCH", { featuredOnHome })),
  deleteScheme: (id) => apiRequest(`admin/schemes/${encodeURIComponent(id)}`, { method: "DELETE" }),
  loans: () => apiRequest("admin/loans"),
  createLoan: (loan) => apiRequest("admin/loans", json(loan)),
  updateLoan: (id, loan) => apiRequest(`admin/loans/${encodeURIComponent(id)}`, update("PUT", loan)),
  deleteLoan: (id) => apiRequest(`admin/loans/${encodeURIComponent(id)}`, { method: "DELETE" }),
  enquiries: () => apiRequest("admin/enquiries"),
  updateEnquiry: (id, patch) => apiRequest(`admin/enquiries/${encodeURIComponent(id)}`, update("PATCH", patch)),
  deleteEnquiry: (id) => apiRequest(`admin/enquiries/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
