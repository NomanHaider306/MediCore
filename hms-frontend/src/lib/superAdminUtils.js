export function getSuperAdmin() {
  if (localStorage.getItem('role') !== 'superadmin') return null
  return {
    superAdminId: Number(localStorage.getItem('superAdminId')),
    name: localStorage.getItem('name') ?? '',
    email: localStorage.getItem('email') ?? '',
    role: 'superadmin',
  }
}

export function setSuperAdmin(data) {
  localStorage.setItem('role', 'superadmin')
  localStorage.setItem('superAdminId', String(data.superAdminId))
  localStorage.setItem('name', data.name ?? '')
  localStorage.setItem('email', data.email ?? '')
}

export function clearSuperAdmin() {
  localStorage.removeItem('role')
  localStorage.removeItem('superAdminId')
  localStorage.removeItem('name')
  localStorage.removeItem('email')
}

export function formatPKR(amount) {
  return `PKR ${Number(amount ?? 0).toLocaleString('en-PK')}`
}

export function maskCNIC(cnic) {
  if (!cnic || cnic.length < 5) return cnic
  return cnic.slice(0, 5) + '-*******-' + (cnic.slice(-1) || 'X')
}

export function statusBadgeClass(status) {
  const map = {
    Active: 'bg-green-100 text-green-700',
    Suspended: 'bg-red-100 text-red-700',
    Pending: 'bg-amber-100 text-amber-700',
    Approved: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700',
  }
  return map[status] ?? 'bg-slate-100 text-slate-600'
}

export function typeBadgeClass() {
  return 'bg-sky-100 text-sky-700'
}
