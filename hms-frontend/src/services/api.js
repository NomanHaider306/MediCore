import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000',
  headers: { 'Content-Type': 'application/json' },
})

export default api

export const superAdminLogin = (data) => api.post('/api/superadmin/login', data)
export const getPlatformAnalytics = () => api.get('/api/superadmin/dashboard')
export const getAllHospitals = () => api.get('/api/superadmin/hospitals')
export const getHospitalById = (id) => api.get(`/api/superadmin/hospitals/${id}`)
export const createHospital = (data) => api.post('/api/superadmin/hospitals', data)
export const updateHospital = (id, data) => api.put(`/api/superadmin/hospitals/${id}`, data)
export const setHospitalStatus = (id, status) => api.put(`/api/superadmin/hospitals/${id}/status`, { status })
export const deleteHospital = (id) => api.delete(`/api/superadmin/hospitals/${id}`)
export const getAdminsForHospital = (hospitalId) => api.get(`/api/superadmin/hospitals/${hospitalId}/admins`)
export const getUnassignedAdmins = () => api.get('/api/superadmin/admins/unassigned')
export const assignAdmin = (hospitalId, adminId, superAdminId) =>
  api.post(`/api/superadmin/hospitals/${hospitalId}/assign-admin`, { adminId, superAdminId })
export const removeAdmin = (hospitalId, adminId) =>
  api.delete(`/api/superadmin/hospitals/${hospitalId}/admins/${adminId}`)
export const getAllRequests = (status = 'all') => api.get(`/api/superadmin/requests?status=${status}`)
export const getRequestById = (id) => api.get(`/api/superadmin/requests/${id}`)
export const approveRequest = (id, { superAdminId, adminName, adminEmail, adminPassword }) =>
  api.post(`/api/superadmin/requests/${id}/approve`, {
    superAdminId,
    adminName,
    adminEmail,
    adminPassword,
  })
export const rejectRequest = (id, superAdminId, reason) =>
  api.post(`/api/superadmin/requests/${id}/reject`, { superAdminId, reason })
export const submitHospitalRequest = (data) => api.post('/api/hospital-request', data)
