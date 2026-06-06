import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Home          from './pages/Home.jsx'
import Login         from './pages/Login.jsx'

// Layouts
import DashboardLayout from './components/layout/DashboardLayout.jsx'
import ProtectedRoute  from './components/ProtectedRoute.jsx'

// Shared
import Profile  from './pages/shared/Profile.jsx'
import Settings from './pages/shared/Settings.jsx'

// Patient
import PatientSignup    from './pages/patient/PatientSignup.jsx'
import PatientDashboard from './pages/patient/PatientDashboard.jsx'
import BookAppointment  from './pages/patient/BookAppointment.jsx'
import MyAppointments   from './pages/patient/MyAppointments.jsx'

// Doctor
import DoctorDashboard    from './pages/doctor/DoctorDashboard.jsx'
import DoctorAppointments from './pages/doctor/DoctorAppointments.jsx'

// Admin
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import ManageDoctors  from './pages/admin/ManageDoctors.jsx'
import ManageStaff    from './pages/admin/ManageStaff.jsx'
import RevenueReport  from './pages/admin/RevenueReport.jsx'

// Pharmacist
import PharmacistDashboard from './pages/pharmacist/PharmacistDashboard.jsx'
import MedicineInventory   from './pages/pharmacist/MedicineInventory.jsx'
import ExpiryAlerts        from './pages/pharmacist/ExpiryAlerts.jsx'

// Receptionist
import ReceptionistDashboard from './pages/receptionist/ReceptionistDashboard.jsx'
import ManageAppointments    from './pages/receptionist/ManageAppointments.jsx'
import PatientHistory        from './pages/receptionist/PatientHistory.jsx'

// SuperAdmin
import SuperAdminLogin       from './pages/superadmin/SuperAdminLogin.jsx'
import SuperAdminLayout      from './components/layout/SuperAdminLayout.jsx'
import SuperAdminDashboard   from './pages/superadmin/SuperAdminDashboard.jsx'
import HospitalsManager      from './pages/superadmin/HospitalsManager.jsx'
import HospitalDetail        from './pages/superadmin/HospitalDetail.jsx'
import RequestsManager       from './pages/superadmin/RequestsManager.jsx'
import CreateHospitalForm    from './pages/superadmin/CreateHospitalForm.jsx'
import SuperAdminProfile     from './pages/superadmin/SuperAdminProfile.jsx'

// Public
import HospitalRequestForm   from './pages/public/HospitalRequestForm.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"               element={<Home />} />
        <Route path="/login"          element={<Login />} />
        <Route path="/login/:role"    element={<Login />} />
        <Route path="/patient/signup" element={<PatientSignup />} />
        <Route path="/request-hospital" element={<HospitalRequestForm />} />

        {/* SuperAdmin — public login */}
        <Route path="/superadmin/login" element={<SuperAdminLogin />} />

        {/* SuperAdmin — protected */}
        <Route path="/superadmin" element={<ProtectedRoute role="superadmin" />}>
          <Route element={<SuperAdminLayout />}>
            <Route index                element={<SuperAdminDashboard />} />
            <Route path="hospitals"     element={<HospitalsManager />} />
            <Route path="hospitals/:id"  element={<HospitalDetail />} />
            <Route path="requests"      element={<RequestsManager />} />
            <Route path="create-hospital" element={<CreateHospitalForm />} />
            <Route path="profile"       element={<SuperAdminProfile />} />
          </Route>
        </Route>

        {/* Patient – DashboardLayout wraps all protected pages */}
        <Route path="/patient" element={<ProtectedRoute role="patient" />}>
          <Route element={<DashboardLayout role="patient" />}>
            <Route index           element={<PatientDashboard />} />
            <Route path="book"         element={<BookAppointment />} />
            <Route path="appointments" element={<MyAppointments />} />
            <Route path="profile"      element={<Profile />} />
            <Route path="settings"     element={<Settings />} />
          </Route>
        </Route>

        {/* Doctor */}
        <Route path="/doctor" element={<ProtectedRoute role="doctor" />}>
          <Route element={<DashboardLayout role="doctor" />}>
            <Route index               element={<DoctorDashboard />} />
            <Route path="appointments" element={<DoctorAppointments />} />
            <Route path="profile"      element={<Profile />} />
            <Route path="settings"     element={<Settings />} />
          </Route>
        </Route>

        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute role="admin" />}>
          <Route element={<DashboardLayout role="admin" />}>
            <Route index          element={<AdminDashboard />} />
            <Route path="doctors" element={<ManageDoctors />} />
            <Route path="staff"   element={<ManageStaff />} />
            <Route path="revenue" element={<RevenueReport />} />
            <Route path="profile"  element={<Profile />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>

        {/* Pharmacist */}
        <Route path="/pharmacist" element={<ProtectedRoute role="pharmacist" />}>
          <Route element={<DashboardLayout role="pharmacist" />}>
            <Route index           element={<PharmacistDashboard />} />
            <Route path="inventory" element={<MedicineInventory />} />
            <Route path="expiry"      element={<ExpiryAlerts />} />
            <Route path="profile"   element={<Profile />} />
            <Route path="settings"  element={<Settings />} />
          </Route>
        </Route>

        {/* Receptionist */}
        <Route path="/receptionist" element={<ProtectedRoute role="receptionist" />}>
          <Route element={<DashboardLayout role="receptionist" />}>
            <Route index               element={<ReceptionistDashboard />} />
            <Route path="appointments" element={<ManageAppointments />} />
            <Route path="history"      element={<PatientHistory />} />
            <Route path="profile"      element={<Profile />} />
            <Route path="settings"     element={<Settings />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}
