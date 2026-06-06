/** Returns hospitalId / hospitalName from the admin session, or null if missing. */
export function getAdminHospital() {
  try {
    const user = JSON.parse(sessionStorage.getItem('hmsUser') || 'null')
    if (!user || user.role !== 'admin' || !user.hospitalId) return null
    return {
      hospitalId: user.hospitalId,
      hospitalName: user.hospitalName ?? 'Your Hospital',
    }
  } catch {
    return null
  }
}

/** Query params object for hospital-scoped admin API calls. */
export function adminHospitalParams() {
  const h = getAdminHospital()
  return h ? { hospitalId: h.hospitalId } : {}
}

/** HospitalId for admin POST bodies (create doctor/staff). */
export function adminHospitalId() {
  return getAdminHospital()?.hospitalId ?? null
}

/** HospitalId from any logged-in role session (doctor, pharmacist, receptionist, admin). */
export function getSessionHospitalId() {
  try {
    const user = JSON.parse(sessionStorage.getItem('hmsUser') || 'null')
    return user?.hospitalId ?? null
  } catch {
    return null
  }
}

/** Query params for hospital-scoped API calls (all staff roles). */
export function sessionHospitalParams() {
  const id = getSessionHospitalId()
  return id ? { hospitalId: id } : {}
}
