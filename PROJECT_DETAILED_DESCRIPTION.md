# Hospital Management System (HMS) - Complete Project Description

## 1. PROJECT OVERVIEW

**Project Name:** Hospital Management System (HMS) / MediCore  
**Architecture:** Full-stack web application with role-based access control  
**Tech Stack:**
- **Backend:** ASP.NET Core 8+ (C#) with MySQL database
- **Frontend:** React 18 with Vite, Tailwind CSS, Ant Design
- **Deployment:** Railway/Render compatible (containerized support)

**Purpose:** Complete healthcare management platform designed for hospitals to manage doctors, patients, appointments, pharmacy inventory, staff, and revenue tracking across multiple user roles.

---

## 2. SYSTEM ARCHITECTURE

### High-Level Overview
```
┌─────────────────────────────────────────────────────────────────┐
│                    React Frontend (Vite)                        │
│  (hms-frontend @ http://localhost:5173)                        │
│  - Tailwind CSS + Ant Design Components                        │
│  - Role-based dashboards (5 user types)                        │
└────────────────────────────────────────────────────────────────┘
                            ↓↑
                     Axios HTTP Calls
                     (CORS Enabled)
                            ↓↑
┌─────────────────────────────────────────────────────────────────┐
│           ASP.NET Core API (HMSApi)                             │
│  (http://localhost:5000)                                       │
│  - 6 Controllers (Patient, Doctor, Admin, etc.)               │
│  - 6 Services (Business Logic Layer)                          │
│  - Dependency Injection                                        │
└────────────────────────────────────────────────────────────────┘
                            ↓↑
                    MySql.Data Driver
                            ↓↑
┌─────────────────────────────────────────────────────────────────┐
│           MySQL Database (hms)                                  │
│  - 9 Core Tables                                              │
│  - Foreign Key Relationships                                  │
└────────────────────────────────────────────────────────────────┘
```

---

## 3. BACKEND ARCHITECTURE

### 3.1 Project Structure

**HMSApi/** - ASP.NET Core REST API
```
HMSApi/
├── Program.cs                    # Startup config, DI setup, CORS
├── appsettings.json             # Logging config
├── appsettings.Development.json  # Dev-specific settings
├── Controllers/                 # API Endpoints (6 files)
│   ├── AdminController.cs       # Admin operations (doctors, staff, revenue)
│   ├── DoctorController.cs      # Doctor login, appointments, stats
│   ├── PatientController.cs     # Patient signup, booking, appointments
│   ├── PharmacistController.cs  # Medicine inventory management
│   ├── ReceptionistController.cs # Appointment & patient history management
│   └── MedicineController.cs    # Public medicine endpoints
├── Services/                    # Business Logic (6 files)
│   ├── AdminService.cs          # Admin business operations
│   ├── DoctorService.cs         # Doctor-specific logic
│   ├── PatientService.cs        # Patient operations
│   ├── PharmacistService.cs     # Pharmacy operations
│   ├── ReceptionistService.cs   # Receptionist operations
│   └── MedicineService.cs       # Medicine management
├── Models/                      # Data Models (8 files)
│   ├── Doctor.cs                # Doctor entity with getters/setters
│   ├── Patient.cs               # Patient entity
│   ├── Appointment.cs           # Appointment booking
│   ├── Medicine.cs              # Pharmacy medicine
│   ├── Admin.cs                 # Admin user
│   ├── Pharmacist.cs            # Pharmacist staff
│   ├── Receptionist.cs          # Receptionist staff
│   └── PatientHistory.cs        # Medical history records
├── Helpers/                     # Utilities
│   └── DB.cs                    # MySql connection management
├── HMSApi.csproj               # Project file (NuGet dependencies)
├── HMSApi.http                 # HTTP testing file (REST client)
├── Dockerfile                  # Container configuration
├── railway.json                # Railway deployment config
├── Properties/
│   └── launchSettings.json      # VS debugging settings
```

### 3.2 Database Connection

**Connection Method:** MySql.Data (official MySQL connector for .NET)

```csharp
// From DB.cs - Environment-based connection string
_connectionString = Environment.GetEnvironmentVariable("MYSQL_CONNECTION_STRING")
    ?? "server=localhost;database=hms;uid=root;pwd=Noman.29;";
```

**Connection Setup:**
- **Development:** Local MySQL (localhost:3306)
- **Production:** Railway/Render environment variable `MYSQL_CONNECTION_STRING`

### 3.3 Dependency Injection (Program.cs)

```csharp
// Services registered as Scoped (new instance per HTTP request)
builder.Services.AddScoped<DoctorService>();
builder.Services.AddScoped<PatientService>();
builder.Services.AddScoped<AdminService>();
builder.Services.AddScoped<PharmacistService>();
builder.Services.AddScoped<ReceptionistService>();
builder.Services.AddScoped<MedicineService>();
```

### 3.4 CORS Configuration

**Allowed Origins:**
- `http://localhost:5173` (Vite dev server)
- `http://localhost:4173` (Vite preview)
- `FRONTEND_URL` environment variable (production)

**Methods:** All allowed  
**Headers:** All allowed

---

## 4. DATABASE SCHEMA

### 4.1 Entity Relationship Diagram (Logical)

```
┌──────────────┐        ┌─────────────────┐        ┌──────────┐
│   Doctors    │◄────┬──┤  Appointments   ├──┬────►│Patients  │
│              │     │  │                 │  │     │          │
│ - DoctorId   │     │  │ - AppointmentId │  │     │-PatientId│
│ - Name       │     │  │ - DoctorId (FK) │  │     │-Name     │
│ - Email      │     │  │ - PatientId(FK) │  │     │-Email    │
│ - Specialty  │     │  │ - Date          │  │     │-Phone    │
│ - Timings    │     │  │ - Status        │  │     └──────────┘
│ - Fee        │     │  │ - Fee           │  │
└──────────────┘     │  │ - Notes         │  │
                     └──┤ - PatientName   ├──┘
                        │                 │
                        └────────┬────────┘
                                 │
                            ┌────▼─────────┐
                            │  Revenue     │
                            │              │
                            │-RevenueId    │
                            │-AppointmentId│
                            │-Amount       │
                            │-Date         │
                            └──────────────┘

┌────────────────────────────────────────────────────┐
│        PatientHistory                              │
├────────────────────────────────────────────────────┤
│ - HistoryId          │  - PatientId (FK) → Patients
│ - PatientId          │  - DoctorId (FK) → Doctors
│ - DoctorId           │  - Diagnosis
│ - Date               │  - Prescription
└────────────────────────────────────────────────────┘

Lookup Tables:
┌─────────────────┐  ┌──────────────────┐  ┌──────────────┐
│    Medicines    │  │   Pharmacists    │  │  Receptionists
├─────────────────┤  ├──────────────────┤  ├──────────────┤
│ - MedicineId    │  │ - PharmacistId   │  │ -ReceptionistId
│ - Name          │  │ - Name           │  │ - Name
│ - Quantity      │  │ - Email          │  │ - Email
│ - Price         │  │ - Password       │  │ - Password
│ - ExpiryDate    │  │ - Password       │  │
└─────────────────┘  └──────────────────┘  └──────────────┘

Admin Table:
┌───────────────────┐
│     Admins        │
├───────────────────┤
│ - AdminId         │
│ - Name (fixed)    │
│ - Password        │
└───────────────────┘
(Predefined credentials: Admin / Admin123)
```

### 4.2 Table Details

| Table Name | Columns | Purpose | Key Details |
|-----------|---------|---------|------------|
| **Doctors** | DoctorId, Name, Email, Password, Specialty, Timings, ConsultationFee | Doctor profiles | Email is UNIQUE |
| **Patients** | PatientId, Name, Email, Password, Phone | Patient accounts | Email is UNIQUE |
| **Appointments** | AppointmentId, DoctorId (FK), PatientId (FK, nullable), PatientName, Date, Status, Notes, Fee | Booking records | PatientId can be NULL for walk-ins |
| **Medicines** | MedicineId, Name, Quantity, Price, ExpiryDate | Pharmacy inventory | Tracks stock levels |
| **Admins** | AdminId, Name, Password | System admin | Only 1 predefined record |
| **Pharmacists** | PharmacistId, Name, Email, Password | Pharmacy staff | Email is UNIQUE |
| **Receptionists** | ReceptionistId, Name, Email, Password | Reception staff | Email is UNIQUE |
| **PatientHistory** | HistoryId, PatientId (FK), DoctorId (FK), Date, Diagnosis, Prescription | Medical records | CASCADE delete on patient removal |
| **Revenue** | RevenueId, AppointmentId (FK), Amount, Date | Financial tracking | Created when appointment is booked |

---

## 5. API ENDPOINTS

### 5.1 Patient Endpoints (`/api/patient`)

| Method | Endpoint | Request Body | Response | Description |
|--------|----------|--------------|----------|-------------|
| POST | `/signup` | `{ Name, Email, Password, Phone }` | Success message | Register new patient |
| POST | `/login` | `{ Email, Password }` | `{ patientId, name, email, phone }` | Patient authentication |
| POST | `/book` | `{ DoctorId, PatientId, PatientName, Date, Notes }` | Success message | Book appointment (auto-fetches doctor fee) |
| GET | `/appointments/{patientId}` | - | Array of appointments | Retrieve patient's bookings |
| PUT | `/cancel/{appointmentId}/{patientId}` | - | Success message | Cancel appointment |
| GET | `/doctors` | - | Array of doctors | Browse all doctors |

### 5.2 Doctor Endpoints (`/api/doctor`)

| Method | Endpoint | Request Body | Response | Description |
|--------|----------|--------------|----------|-------------|
| POST | `/login` | `{ Email, Password }` | `{ doctorId, name, email, specialty, timings }` | Doctor authentication |
| GET | `/appointments/{doctorId}` | - | Array of appointments | View scheduled appointments |
| PUT | `/appointment/status` | `{ AppointmentId, Status }` | Success message | Update appointment status |
| PUT | `/appointment/{id}/notes` | `{ Notes }` | Success message | Add clinical notes |
| PUT | `/timings` | `{ DoctorId, Timings }` | Success message | Update availability |
| GET | `/stats/{doctorId}` | - | `{ totalAppointments }` | Get appointment statistics |

### 5.3 Admin Endpoints (`/api/admin`)

| Method | Endpoint | Request Body | Response | Description |
|--------|----------|--------------|----------|-------------|
| POST | `/login` | `{ Name, Password }` | `{ adminId, name }` | Admin authentication |
| **Doctors** |
| GET | `/doctors` | - | Array of doctors | List all doctors |
| POST | `/doctor` | `{ Name, Email, Password, Specialty, Timings, ConsultationFee }` | Success | Add doctor |
| DELETE | `/doctor/{id}` | - | Success | Remove doctor |
| **Pharmacists** |
| GET | `/pharmacists` | - | Array of pharmacists | List all pharmacists |
| POST | `/pharmacist` | `{ Name, Email, Password }` | Success | Add pharmacist |
| DELETE | `/pharmacist/{id}` | - | Success | Remove pharmacist |
| **Receptionists** |
| GET | `/receptionists` | - | Array of receptionists | List all receptionists |
| POST | `/receptionist` | `{ Name, Email, Password }` | Success | Add receptionist |
| DELETE | `/receptionist/{id}` | - | Success | Remove receptionist |
| **Revenue** |
| GET | `/revenue` | - | Revenue data | Financial reports |

### 5.4 Pharmacist Endpoints (`/api/pharmacist`)

| Method | Endpoint | Request Body | Response | Description |
|--------|----------|--------------|----------|-------------|
| POST | `/login` | `{ Email, Password }` | `{ pharmacistId, name, email }` | Pharmacist authentication |
| GET | `/inventory` | - | Array of medicines | View stock |
| POST | `/medicine` | `{ Name, Quantity, Price, ExpiryDate }` | Success | Add medicine |
| PUT | `/medicine/{id}` | `{ Name, Quantity, Price, ExpiryDate }` | Success | Update medicine |
| DELETE | `/medicine/{id}` | - | Success | Remove medicine |

### 5.5 Receptionist Endpoints (`/api/receptionist`)

| Method | Endpoint | Request Body | Response | Description |
|--------|----------|--------------|----------|-------------|
| POST | `/login` | `{ Email, Password }` | `{ receptionistId, name, email }` | Receptionist authentication |
| POST | `/appointment` | `{ DoctorId, PatientName, Date, Notes, Fee }` | Success | Create walk-in appointment |
| GET | `/appointments` | - | Array of all appointments | View all bookings |
| GET | `/patient-history/{patientId}` | - | Medical history | Access patient records |

### 5.6 Utility Endpoints

| Method | Endpoint | Response | Description |
|--------|----------|----------|-------------|
| GET | `/health` | `{ status: "healthy", timestamp }` | Health check (for Railway/Render monitoring) |

---

## 6. FRONTEND ARCHITECTURE

### 6.1 Project Structure

**hms-frontend/** - React + Vite
```
hms-frontend/
├── package.json                 # Dependencies & scripts
├── vite.config.js              # Vite configuration
├── tailwind.config.js          # Tailwind CSS customization
├── postcss.config.js           # PostCSS setup
├── index.html                  # HTML entry point
├── src/
│   ├── main.jsx                # React entry point
│   ├── App.jsx                 # Main router component (React Router v6)
│   ├── index.css               # Global styles
│   ├── components/
│   │   ├── Navbar.jsx          # Header with mobile menu
│   │   ├── ProtectedRoute.jsx  # Role-based route guard
│   │   ├── layout/
│   │   │   ├── DashboardLayout.jsx   # Main dashboard shell
│   │   │   └── Sidebar.jsx           # Navigation sidebar
│   │   └── ui/
│   │       ├── Avatar.jsx           # User avatar component
│   │       ├── Badge.jsx            # Status badge component
│   │       ├── StatCard.jsx         # Dashboard stat card
│   │       ├── EmptyState.jsx       # Empty state placeholder
│   │       └── PageHeader.jsx       # Page title component
│   ├── pages/
│   │   ├── Home.jsx                 # Landing page (Hero + Features)
│   │   ├── Login.jsx                # Universal login form
│   │   ├── shared/
│   │   │   ├── Profile.jsx          # User profile page
│   │   │   └── Settings.jsx         # User settings
│   │   ├── patient/
│   │   │   ├── PatientDashboard.jsx      # Patient home
│   │   │   ├── BookAppointment.jsx       # Book appointment form
│   │   │   ├── MyAppointments.jsx        # List patient appointments
│   │   │   └── PatientSignup.jsx        # Patient registration
│   │   ├── doctor/
│   │   │   ├── DoctorDashboard.jsx       # Doctor home with stats
│   │   │   └── DoctorAppointments.jsx    # Manage appointments
│   │   ├── admin/
│   │   │   ├── AdminDashboard.jsx        # Admin overview
│   │   │   ├── ManageDoctors.jsx         # Doctor CRUD
│   │   │   ├── ManageStaff.jsx           # Pharmacist & Receptionist CRUD
│   │   │   └── RevenueReport.jsx         # Financial analytics
│   │   ├── pharmacist/
│   │   │   ├── PharmacistDashboard.jsx   # Pharmacy home
│   │   │   └── MedicineInventory.jsx     # Medicine CRUD
│   │   └── receptionist/
│   │       ├── ReceptionistDashboard.jsx    # Reception home
│   │       ├── ManageAppointments.jsx       # Book appointments
│   │       └── PatientHistory.jsx          # View patient records
│   ├── services/
│   │   └── api.js               # Axios instance & HTTP client
│   ├── hooks/                   # Custom React hooks (empty)
│   └── lib/
│       └── utils.js             # Utility functions
```

### 6.2 Frontend Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| **react** | 18.3.1 | Core React library |
| **react-dom** | 18.3.1 | React DOM rendering |
| **react-router-dom** | 6.24.0 | Client-side routing |
| **axios** | 1.7.2 | HTTP client for API calls |
| **antd** | 6.3.7 | UI component library |
| @ant-design/icons | 6.2.2 | Icon set |
| **tailwindcss** | 3.4.6 | Utility-first CSS framework |
| **lucide-react** | 1.14.0 | Icon library |
| **recharts** | 3.8.1 | Charting library (for dashboards) |
| clsx | 2.1.1 | Conditional CSS class utility |
| tailwind-merge | 3.5.0 | Merge Tailwind classes intelligently |
| **vite** | 5.3.1 | Build tool (dev server) |

### 6.3 Routing Structure (React Router)

```
/
├── Public Routes
│   ├── / (Home - landing page)
│   ├── /login (Login form with role selection)
│   ├── /login/:role (Specific role login)
│   └── /patient/signup (Patient registration)
│
├── /patient (ProtectedRoute: role="patient")
│   ├── / (PatientDashboard)
│   ├── /book (BookAppointment)
│   ├── /appointments (MyAppointments)
│   ├── /profile (Profile)
│   └── /settings (Settings)
│
├── /doctor (ProtectedRoute: role="doctor")
│   ├── / (DoctorDashboard)
│   ├── /appointments (DoctorAppointments)
│   ├── /profile (Profile)
│   └── /settings (Settings)
│
├── /admin (ProtectedRoute: role="admin")
│   ├── / (AdminDashboard)
│   ├── /doctors (ManageDoctors)
│   ├── /staff (ManageStaff)
│   ├── /revenue (RevenueReport)
│   ├── /profile (Profile)
│   └── /settings (Settings)
│
├── /pharmacist (ProtectedRoute: role="pharmacist")
│   ├── / (PharmacistDashboard)
│   ├── /inventory (MedicineInventory)
│   ├── /profile (Profile)
│   └── /settings (Settings)
│
├── /receptionist (ProtectedRoute: role="receptionist")
│   ├── / (ReceptionistDashboard)
│   ├── /appointments (ManageAppointments)
│   ├── /history (PatientHistory)
│   ├── /profile (Profile)
│   └── /settings (Settings)
│
└── * (Redirect to /)
```

### 6.4 Styling & Design System

**Tailwind CSS Customization:**
- **Primary Color:** Sky Blue (#0EA5E9) - core branding
- **Secondary Color:** Teal (#14B8A6) - accents
- **Surface:** Light gray (#F8FAFC) - backgrounds
- **Border:** Light gray (#E2E8F0)
- **Font Family:** Inter + system fonts
- **Custom Shadows:** Card shadows, glow effects
- **Custom Animations:** Fade-up entrance animation

**UI Components:** Built with Tailwind + Ant Design  
- Form inputs, buttons, cards, modals  
- Icons from Lucide React  
- Charts from Recharts

### 6.5 Authentication Flow

```
User Login
    ↓
/login page (enter credentials)
    ↓
POST /api/{role}/login (e.g., /api/patient/login)
    ↓
Backend verifies email/password
    ↓
Returns: { userId, name, email, ... }
    ↓
Frontend stores in localStorage/state
    ↓
ProtectedRoute validates token
    ↓
Access granted → Navigate to dashboard
```

**Auth Storage:** localStorage (userId, role, user data)  
**Session Management:** Browser-based (not tokens/JWT yet)

---

## 7. KEY FEATURES

### 7.1 By User Role

#### **Patient Portal**
- Self-service signup/login
- Browse doctors by specialty
- Book appointments with real-time availability
- Cancel appointments
- View appointment history
- Track medical history
- Receive appointment reminders

#### **Doctor Portal**
- View scheduled appointments
- Update appointment status (Pending → Confirmed → Completed/Cancelled)
- Add clinical notes to appointments
- Update availability timings
- View appointment statistics
- Profile management

#### **Admin Dashboard**
- Manage doctors (add/remove/edit)
- Manage pharmacists (add/remove)
- Manage receptionists (add/remove)
- Revenue/financial reports
- System-wide statistics
- User management

#### **Pharmacist Portal**
- Medicine inventory management (CRUD)
- Track medicine expiry dates
- Monitor stock levels
- Add new medicines to inventory
- Update prices

#### **Receptionist Portal**
- Create appointments on behalf of patients (walk-ins)
- View all appointments
- Manage appointment schedules
- Access patient medical history
- Patient record tracking

### 7.2 Core Features

1. **Multi-role Authentication:** 5 distinct user types with role-based access
2. **Appointment Management:** Book, schedule, cancel, track
3. **Medical Records:** Patient history, diagnosis, prescriptions
4. **Pharmacy System:** Inventory tracking, expiry management
5. **Financial Tracking:** Revenue per appointment, financial reports
6. **Real-time Updates:** Appointment status changes reflected immediately
7. **Responsive Design:** Works on desktop, tablet, mobile
8. **CORS-enabled API:** Secure cross-origin requests
9. **Scalable Architecture:** Containerized deployment support

---

## 8. TECHNOLOGY STACK SUMMARY

### Backend
- **Runtime:** .NET 8+ (C#)
- **Framework:** ASP.NET Core
- **Database:** MySQL 8+
- **ORM:** Raw SQL + MySql.Data connector
- **Deployment:** Docker (Railway/Render compatible)

### Frontend
- **Runtime:** Node.js 16+
- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **UI Components:** Ant Design + Lucide Icons
- **HTTP Client:** Axios
- **Routing:** React Router v6
- **Charts:** Recharts
- **Deployment:** Vercel/Netlify/Render

### DevOps
- **Containerization:** Docker (HMSApi.csproj compatible)
- **Deployment Platforms:** Railway.app, Render.com, Vercel
- **Environment Config:** Environment variables for DB & API URLs

---

## 9. CURRENT STATE & GAPS

### ✅ Implemented Features
- Multi-role authentication system
- CRUD operations for all entities
- Appointment booking & management
- Pharmacy inventory tracking
- Basic revenue tracking
- Role-based dashboards
- Responsive frontend UI
- API rate limiting ready (basic CORS)

### ⚠️ Missing/Incomplete Features

#### **Backend Gaps:**
1. **No JWT/Token-based Auth** - Currently using session-based auth (localStorage)
2. **No Data Validation** - Input sanitization needed
3. **No Error Handling** - Limited exception handling
4. **No Logging** - No audit trails
5. **No Pagination** - Large datasets could be slow
6. **No Search/Filter** - Limited query capabilities
7. **No API Documentation** - Swagger/OpenAPI missing
8. **No Rate Limiting** - No protection against brute force
9. **No Encryption** - Passwords stored in plain text (SECURITY RISK!)
10. **No Transactions** - Multi-step operations not atomic

#### **Frontend Gaps:**
1. **No Form Validation** - Client-side validation missing
2. **No Error Boundaries** - App crashes on errors
3. **No Loading States** - No spinners/skeletons
4. **No Notifications** - No toast/alert system
5. **No Offline Support** - No PWA capability
6. **No Analytics** - No user tracking
7. **Limited Mobile UX** - Small form inputs on mobile
8. **No Real-time Updates** - WebSocket not implemented
9. **No Image Upload** - Profile pictures not supported
10. **No Data Export** - Can't export reports as PDF/CSV

#### **Database Gaps:**
1. **No Audit Logs** - No change history
2. **No Soft Deletes** - No data recovery
3. **No Backup Strategy** - Risk of data loss
4. **No Indexing** - Query performance issues

---

## 10. ADVANCED FEATURE OPPORTUNITIES

### High-Priority Enhancements
1. **Secure Authentication:** JWT tokens, password hashing (bcrypt), session management
2. **Real-time Notifications:** WebSocket/SignalR for live updates, email/SMS reminders
3. **Advanced Search & Filtering:** Filter appointments by date, status, doctor specialty
4. **Pagination & Lazy Loading:** Handle large datasets efficiently
5. **File Management:** Patient reports, prescriptions, medical documents
6. **Video Consultations:** Telemedicine integration (Zoom/Jitsi)
7. **Prescription Management:** Digital prescriptions, medicine recommendations

### UI/UX Improvements
1. **Dark Mode:** Theme switching
2. **Mobile-First Redesign:** Optimized for small screens
3. **Accessibility:** WCAG compliance, keyboard navigation
4. **Better Dashboard Analytics:** Charts, KPIs, trends
5. **Calendar View:** Visual appointment scheduling
6. **Email Verification:** OTP/verification during signup
7. **Advanced Search:** Global search across system

### Data & Analytics
1. **Business Intelligence:** Revenue trends, patient demographics, doctor performance
2. **Export Reports:** PDF/CSV export of financial & operational reports
3. **Audit Logs:** Complete activity tracking
4. **Performance Metrics:** System KPIs, SLA monitoring

### DevOps & Infrastructure
1. **Automated Testing:** Unit, integration, E2E tests
2. **CI/CD Pipeline:** GitHub Actions or GitLab CI
3. **Monitoring:** Application performance monitoring (APM)
4. **Database Replication:** High availability setup
5. **Backup Strategy:** Automated MySQL backups

---

## 11. DEPLOYMENT CONFIGURATION

### Environment Variables Required

**Backend (HMSApi):**
```env
# Production deployment
MYSQL_CONNECTION_STRING=server=prod-db.railway.app;database=hms;uid=user;pwd=password;
FRONTEND_URL=https://medicore.vercel.app
PORT=8080
ASPNETCORE_ENVIRONMENT=Production
```

**Frontend:**
```env
VITE_API_URL=https://hmsapi.railway.app
```

### Docker Support
- `Dockerfile` exists in HMSApi/ for containerization
- `railway.json` configured for Railway.app deployment
- Both frontend & backend deployable independently

---

## 12. QUICK START

### Local Development

**Backend:**
```bash
cd HMSApi
dotnet restore
dotnet run  # API at http://localhost:5000
```

**Frontend:**
```bash
cd hms-frontend
npm install
npm run dev  # UI at http://localhost:5173
```

**Database:**
```bash
mysql -u root -p < schema.sql
```

---

## 13. CONCLUSION

**Current State:** Functional, working full-stack hospital management system with basic CRUD operations and multi-role support. Good foundation for a healthcare platform.

**Maturity Level:** MVP (Minimum Viable Product) - Production-ready features missing (auth security, error handling, data validation, notifications)

**Recommendation Priority for Improvements:**
1. **Security:** Fix password hashing, implement JWT auth
2. **Data Validation:** Input sanitization on backend
3. **Error Handling:** Comprehensive exception handling
4. **Notifications:** Email/SMS alerts for appointments
5. **Advanced Features:** Real-time updates, video consultations, analytics
