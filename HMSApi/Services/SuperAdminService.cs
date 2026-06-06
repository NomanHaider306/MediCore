using System.Text.RegularExpressions;
using HMSApi.Helpers;
using HMSApi.Models;
using MySql.Data.MySqlClient;

namespace HMSApi.Services
{
    public class ApproveResult
    {
        public int HospitalId { get; set; }
        public int AdminId { get; set; }
        public bool EmailWarning { get; set; }
    }

    public class SuperAdminService
    {
        private readonly DB db = new DB();
        private readonly SendGridEmailService _sendGrid;
        private readonly ILogger<SuperAdminService> _logger;
        private static readonly Regex CnicRegex = new(@"^\d{5}-\d{7}-\d{1}$", RegexOptions.Compiled);

        public SuperAdminService(SendGridEmailService sendGrid, ILogger<SuperAdminService> logger)
        {
            _sendGrid = sendGrid;
            _logger = logger;
        }

        // ── Authentication ───────────────────────────────────────

        public SuperAdmin? Login(string email, string password)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(
                "SELECT * FROM SuperAdmins WHERE Email=@e AND Password=@p", con);
            cmd.Parameters.AddWithValue("@e", email);
            cmd.Parameters.AddWithValue("@p", password);
            using var r = cmd.ExecuteReader();
            if (!r.Read()) return null;
            var sa = new SuperAdmin();
            sa.setSuperAdminId(r.GetInt32("SuperAdminId"));
            sa.setName(r.GetString("Name"));
            sa.setEmail(r.GetString("Email"));
            sa.setCreatedAt(r.GetDateTime("CreatedAt"));
            return sa;
        }

        // ── Hospital CRUD ────────────────────────────────────────

        public List<Hospital> GetAllHospitals()
        {
            var list = new List<Hospital>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(@"
                SELECT ps.*, h.Address, h.Country, h.Phone, h.Email, h.LicenseNumber,
                       h.BedCapacity, h.CreatedAt, h.CreatedBySuperAdmin, h.LogoUrl
                FROM PlatformStats ps
                JOIN Hospitals h ON h.HospitalId = ps.HospitalId
                ORDER BY ps.TotalRevenue DESC", con);
            using var r = cmd.ExecuteReader();
            while (r.Read()) list.Add(ReadHospital(r));
            return list;
        }

        public List<Hospital> GetActiveHospitals()
        {
            var list = new List<Hospital>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(@"
                SELECT ps.*, h.Address, h.Country, h.Phone, h.Email, h.LicenseNumber,
                       h.BedCapacity, h.CreatedAt, h.CreatedBySuperAdmin, h.LogoUrl
                FROM PlatformStats ps
                JOIN Hospitals h ON h.HospitalId = ps.HospitalId
                WHERE h.Status = 'Active'
                ORDER BY ps.HospitalName ASC", con);
            using var r = cmd.ExecuteReader();
            while (r.Read()) list.Add(ReadHospital(r));
            return list;
        }

        public Hospital? GetHospitalById(int id)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(@"
                SELECT ps.*, h.Address, h.Country, h.Phone, h.Email, h.LicenseNumber,
                       h.BedCapacity, h.CreatedAt, h.CreatedBySuperAdmin, h.LogoUrl
                FROM PlatformStats ps
                JOIN Hospitals h ON h.HospitalId = ps.HospitalId
                WHERE ps.HospitalId = @id", con);
            cmd.Parameters.AddWithValue("@id", id);
            using var r = cmd.ExecuteReader();
            return r.Read() ? ReadHospital(r) : null;
        }

        public int CreateHospital(Hospital h)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(@"
                INSERT INTO Hospitals(Name, Address, City, Country, Phone, Email, LicenseNumber,
                    BedCapacity, HospitalType, Status, LogoUrl, CreatedBySuperAdmin)
                VALUES(@n, @a, @c, @co, @ph, @em, @lic, @bed, @type, @st, @logo, @csa)", con);
            BindHospitalParams(cmd, h);
            cmd.Parameters.AddWithValue("@csa", h.getCreatedBySuperAdmin() ? 1 : 0);
            cmd.ExecuteNonQuery();
            return (int)cmd.LastInsertedId;
        }

        public void UpdateHospital(Hospital h)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(@"
                UPDATE Hospitals SET Name=@n, Address=@a, City=@c, Country=@co, Phone=@ph,
                    Email=@em, LicenseNumber=@lic, BedCapacity=@bed, HospitalType=@type,
                    Status=@st, LogoUrl=@logo WHERE HospitalId=@id", con);
            BindHospitalParams(cmd, h);
            cmd.Parameters.AddWithValue("@id", h.getHospitalId());
            cmd.ExecuteNonQuery();
        }

        public void SetHospitalStatus(int hospitalId, string status)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("UPDATE Hospitals SET Status=@s WHERE HospitalId=@id", con);
            cmd.Parameters.AddWithValue("@s", status);
            cmd.Parameters.AddWithValue("@id", hospitalId);
            cmd.ExecuteNonQuery();
        }

        public void DeleteHospital(int hospitalId) => SetHospitalStatus(hospitalId, "Suspended");

        // ── Request management ───────────────────────────────────

        public List<HospitalRequest> GetAllRequests(string statusFilter = "all")
        {
            var list = new List<HospitalRequest>();
            using var con = db.GetConnection();
            con.Open();
            var sql = "SELECT * FROM HospitalRequests";
            if (statusFilter != "all")
                sql += " WHERE Status = @status";
            sql += " ORDER BY SubmittedAt DESC";
            var cmd = new MySqlCommand(sql, con);
            if (statusFilter != "all")
                cmd.Parameters.AddWithValue("@status", char.ToUpper(statusFilter[0]) + statusFilter[1..].ToLower());
            using var r = cmd.ExecuteReader();
            while (r.Read()) list.Add(ReadRequest(r));
            return list;
        }

        public HospitalRequest? GetRequestById(int id)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("SELECT * FROM HospitalRequests WHERE RequestId=@id", con);
            cmd.Parameters.AddWithValue("@id", id);
            using var r = cmd.ExecuteReader();
            return r.Read() ? ReadRequest(r) : null;
        }

        public int SubmitRequest(HospitalRequest req)
        {
            ValidateRequest(req);

            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(@"
                INSERT INTO HospitalRequests(HospitalName, Address, City, Country, Phone,
                    RequesterEmail, RequesterName, RequesterCNIC, LicenseNumber, HospitalType,
                    BedCapacity, YearsOperating, Justification)
                VALUES(@hn, @a, @c, @co, @ph, @em, @rn, @cnic, @lic, @type, @bed, @years, @just)", con);
            BindRequestParams(cmd, req);
            cmd.ExecuteNonQuery();
            return (int)cmd.LastInsertedId;
        }

        public async Task<ApproveResult> ApproveRequest(
            int requestId, int superAdminId,
            string adminName, string adminEmail, string adminPassword)
        {
            if (string.IsNullOrWhiteSpace(adminName))
                throw new InvalidOperationException("Admin name is required.");
            if (string.IsNullOrWhiteSpace(adminEmail))
                throw new InvalidOperationException("Admin email is required.");
            if (string.IsNullOrWhiteSpace(adminPassword))
                throw new InvalidOperationException("Admin password is required.");

            HospitalRequest req;
            int hospitalId;
            int adminId;

            using (var con = db.GetConnection())
            {
                con.Open();
                using var tx = con.BeginTransaction();

                try
                {
                    var getCmd = new MySqlCommand("SELECT * FROM HospitalRequests WHERE RequestId=@id", con, tx);
                    getCmd.Parameters.AddWithValue("@id", requestId);
                    using var r = getCmd.ExecuteReader();
                    if (!r.Read()) throw new InvalidOperationException("Request not found.");
                    if (r.GetString("Status") != "Pending")
                        throw new InvalidOperationException("Only pending requests can be approved.");
                    req = ReadRequest(r);
                    r.Close();

                    var insertCmd = new MySqlCommand(@"
                        INSERT INTO Hospitals(Name, Address, City, Country, Phone, Email, LicenseNumber,
                            BedCapacity, HospitalType, Status, CreatedBySuperAdmin)
                        VALUES(@n, @a, @c, @co, @ph, @em, @lic, @bed, @type, 'Active', 0)", con, tx);
                    insertCmd.Parameters.AddWithValue("@n", req.getHospitalName());
                    insertCmd.Parameters.AddWithValue("@a", req.getAddress());
                    insertCmd.Parameters.AddWithValue("@c", req.getCity());
                    insertCmd.Parameters.AddWithValue("@co", req.getCountry());
                    insertCmd.Parameters.AddWithValue("@ph", req.getPhone());
                    insertCmd.Parameters.AddWithValue("@em", req.getRequesterEmail());
                    insertCmd.Parameters.AddWithValue("@lic", req.getLicenseNumber());
                    insertCmd.Parameters.AddWithValue("@bed", req.getBedCapacity());
                    insertCmd.Parameters.AddWithValue("@type", req.getHospitalType());
                    insertCmd.ExecuteNonQuery();
                    hospitalId = (int)insertCmd.LastInsertedId;

                    var adminCmd = new MySqlCommand(
                        "INSERT INTO Admins(Name, Password, HospitalId) VALUES(@n, @p, @hid)", con, tx);
                    adminCmd.Parameters.AddWithValue("@n", adminName);
                    adminCmd.Parameters.AddWithValue("@p", adminPassword);
                    adminCmd.Parameters.AddWithValue("@hid", hospitalId);
                    adminCmd.ExecuteNonQuery();
                    adminId = (int)adminCmd.LastInsertedId;

                    var assignCmd = new MySqlCommand(
                        "INSERT INTO HospitalAdmins(HospitalId, AdminId, AssignedBy) VALUES(@hid, @aid, @sa)", con, tx);
                    assignCmd.Parameters.AddWithValue("@hid", hospitalId);
                    assignCmd.Parameters.AddWithValue("@aid", adminId);
                    assignCmd.Parameters.AddWithValue("@sa", superAdminId);
                    assignCmd.ExecuteNonQuery();

                    var updateCmd = new MySqlCommand(@"
                        UPDATE HospitalRequests SET Status='Approved', ReviewedBy=@sa, ReviewedAt=NOW()
                        WHERE RequestId=@id", con, tx);
                    updateCmd.Parameters.AddWithValue("@sa", superAdminId);
                    updateCmd.Parameters.AddWithValue("@id", requestId);
                    updateCmd.ExecuteNonQuery();

                    tx.Commit();
                }
                catch
                {
                    tx.Rollback();
                    throw;
                }
            }

            bool emailWarning = false;
            try
            {
                await _sendGrid.SendCredentialsEmailAsync(
                    req.getRequesterEmail(),
                    req.getRequesterName(),
                    req.getHospitalName(),
                    adminName,
                    adminEmail,
                    adminPassword);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to send credentials email to {Email}", req.getRequesterEmail());
                emailWarning = true;
            }

            return new ApproveResult { HospitalId = hospitalId, AdminId = adminId, EmailWarning = emailWarning };
        }

        public void RejectRequest(int requestId, int superAdminId, string reason)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(@"
                UPDATE HospitalRequests SET Status='Rejected', RejectionReason=@reason,
                    ReviewedBy=@sa, ReviewedAt=NOW() WHERE RequestId=@id AND Status='Pending'", con);
            cmd.Parameters.AddWithValue("@reason", reason);
            cmd.Parameters.AddWithValue("@sa", superAdminId);
            cmd.Parameters.AddWithValue("@id", requestId);
            if (cmd.ExecuteNonQuery() == 0)
                throw new InvalidOperationException("Request not found or already reviewed.");
        }

        // ── Admin assignment ─────────────────────────────────────

        public List<Admin> GetUnassignedAdmins()
        {
            var list = new List<Admin>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(@"
                SELECT a.* FROM Admins a
                WHERE a.AdminId NOT IN (SELECT AdminId FROM HospitalAdmins)", con);
            using var r = cmd.ExecuteReader();
            while (r.Read())
            {
                var a = new Admin();
                a.setAdminId(r.GetInt32("AdminId"));
                a.setName(r.GetString("Name"));
                list.Add(a);
            }
            return list;
        }

        public void AssignAdminToHospital(int hospitalId, int adminId, int superAdminId)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(@"
                INSERT INTO HospitalAdmins(HospitalId, AdminId, AssignedBy)
                VALUES(@hid, @aid, @sa)", con);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            cmd.Parameters.AddWithValue("@aid", adminId);
            cmd.Parameters.AddWithValue("@sa", superAdminId);
            cmd.ExecuteNonQuery();

            var updateCmd = new MySqlCommand("UPDATE Admins SET HospitalId=@hid WHERE AdminId=@aid", con);
            updateCmd.Parameters.AddWithValue("@hid", hospitalId);
            updateCmd.Parameters.AddWithValue("@aid", adminId);
            updateCmd.ExecuteNonQuery();
        }

        public void RemoveAdminFromHospital(int hospitalId, int adminId)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(
                "DELETE FROM HospitalAdmins WHERE HospitalId=@hid AND AdminId=@aid", con);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            cmd.Parameters.AddWithValue("@aid", adminId);
            cmd.ExecuteNonQuery();
        }

        public List<(Admin admin, DateTime assignedAt)> GetAdminsForHospital(int hospitalId)
        {
            var list = new List<(Admin, DateTime)>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(@"
                SELECT a.AdminId, a.Name, ha.AssignedAt
                FROM HospitalAdmins ha
                JOIN Admins a ON a.AdminId = ha.AdminId
                WHERE ha.HospitalId = @hid", con);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            using var r = cmd.ExecuteReader();
            while (r.Read())
            {
                var a = new Admin();
                a.setAdminId(r.GetInt32("AdminId"));
                a.setName(r.GetString("Name"));
                list.Add((a, r.GetDateTime("AssignedAt")));
            }
            return list;
        }

        // ── Platform analytics ───────────────────────────────────

        public object GetPlatformAnalytics()
        {
            using var con = db.GetConnection();
            con.Open();

            int totalHospitals = ScalarInt(con, "SELECT COUNT(*) FROM Hospitals");
            int activeHospitals = ScalarInt(con, "SELECT COUNT(*) FROM Hospitals WHERE Status='Active'");
            int totalDoctors = ScalarInt(con, "SELECT COUNT(*) FROM Doctors");
            int totalPatients = ScalarInt(con, "SELECT COUNT(*) FROM Patients");
            decimal totalRevenue = ScalarDecimal(con, "SELECT COALESCE(SUM(Amount),0) FROM Revenue");
            int pendingRequests = ScalarInt(con, "SELECT COUNT(*) FROM HospitalRequests WHERE Status='Pending'");

            var revenueByHospital = new List<object>();
            var revCmd = new MySqlCommand(@"
                SELECT HospitalName, TotalRevenue FROM PlatformStats
                ORDER BY TotalRevenue DESC LIMIT 10", con);
            using (var r = revCmd.ExecuteReader())
                while (r.Read())
                    revenueByHospital.Add(new { hospitalName = r.GetString("HospitalName"), revenue = r.GetDecimal("TotalRevenue") });

            var appointmentsByMonth = new List<object>();
            var apptCmd = new MySqlCommand(@"
                SELECT DATE_FORMAT(Date, '%b %Y') AS MonthLabel,
                       YEAR(Date) AS Yr, MONTH(Date) AS Mo, COUNT(*) AS Count
                FROM Appointments
                WHERE Date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
                GROUP BY YEAR(Date), MONTH(Date), DATE_FORMAT(Date, '%b %Y')
                ORDER BY Yr, Mo", con);
            using (var r = apptCmd.ExecuteReader())
                while (r.Read())
                    appointmentsByMonth.Add(new { month = r.GetString("MonthLabel"), count = r.GetInt32("Count") });

            var hospitalsByType = new List<object>();
            var typeCmd = new MySqlCommand(
                "SELECT HospitalType, COUNT(*) AS Count FROM Hospitals GROUP BY HospitalType", con);
            using (var r = typeCmd.ExecuteReader())
                while (r.Read())
                    hospitalsByType.Add(new { type = r.GetString("HospitalType"), count = r.GetInt32("Count") });

            var hospitalsByCity = new List<object>();
            var cityCmd = new MySqlCommand(@"
                SELECT City, COUNT(*) AS Count FROM Hospitals
                WHERE City IS NOT NULL AND City != ''
                GROUP BY City ORDER BY Count DESC LIMIT 8", con);
            using (var r = cityCmd.ExecuteReader())
                while (r.Read())
                    hospitalsByCity.Add(new { city = r.GetString("City"), count = r.GetInt32("Count") });

            var recentRequests = new List<object>();
            var reqCmd = new MySqlCommand(
                "SELECT * FROM HospitalRequests ORDER BY SubmittedAt DESC LIMIT 5", con);
            using (var r = reqCmd.ExecuteReader())
                while (r.Read())
                {
                    var req = ReadRequest(r);
                    recentRequests.Add(new
                    {
                        requestId = req.getRequestId(),
                        hospitalName = req.getHospitalName(),
                        city = req.getCity(),
                        requesterName = req.getRequesterName(),
                        status = req.getStatus(),
                        submittedAt = req.getSubmittedAt().ToString("yyyy-MM-dd"),
                        daysAgo = req.getDaysAgo()
                    });
                }

            var hospitalStats = GetAllHospitals().Select(h => new
            {
                hospitalId = h.getHospitalId(),
                hospitalName = h.getName(),
                city = h.getCity(),
                status = h.getStatus(),
                doctorCount = h.getDoctorCount(),
                patientCount = h.getPatientCount(),
                appointmentCount = h.getAppointmentCount(),
                totalRevenue = h.getTotalRevenue()
            });

            return new
            {
                totalHospitals,
                activeHospitals,
                totalDoctors,
                totalPatients,
                totalRevenue,
                pendingRequests,
                revenueByHospital,
                appointmentsByMonth,
                hospitalsByType,
                hospitalsByCity,
                recentRequests,
                hospitalStats
            };
        }

        // ── Validation ───────────────────────────────────────────

        private void ValidateRequest(HospitalRequest req)
        {
            if (!CnicRegex.IsMatch(req.getRequesterCNIC()))
                throw new InvalidOperationException("CNIC must be in format XXXXX-XXXXXXX-X.");

            if (req.getBedCapacity() < 5 || req.getBedCapacity() > 10000)
                throw new InvalidOperationException("Bed capacity must be between 5 and 10,000.");

            if (req.getYearsOperating() < 0 || req.getYearsOperating() > 200)
                throw new InvalidOperationException("Years operating must be between 0 and 200.");

            using var con = db.GetConnection();
            con.Open();

            var pendingLic = ScalarInt(con,
                "SELECT COUNT(*) FROM HospitalRequests WHERE LicenseNumber=@lic AND Status != 'Rejected'",
                ("@lic", req.getLicenseNumber()));
            if (pendingLic > 0)
                throw new InvalidOperationException("A request with this license number is already pending or approved.");

            var existingLic = ScalarInt(con,
                "SELECT COUNT(*) FROM Hospitals WHERE LicenseNumber=@lic",
                ("@lic", req.getLicenseNumber()));
            if (existingLic > 0)
                throw new InvalidOperationException("This hospital is already registered on MediCore.");

            var emailCooldown = ScalarInt(con, @"
                SELECT COUNT(*) FROM HospitalRequests
                WHERE RequesterEmail=@em AND Status='Pending'
                  AND SubmittedAt > DATE_SUB(NOW(), INTERVAL 30 DAY)",
                ("@em", req.getRequesterEmail()));
            if (emailCooldown > 0)
                throw new InvalidOperationException("You already have a pending request submitted within the last 30 days. Please wait for it to be reviewed.");
        }

        // ── Helpers ──────────────────────────────────────────────

        private static Hospital ReadHospital(MySqlDataReader r)
        {
            var h = new Hospital();
            h.setHospitalId(r.GetInt32("HospitalId"));
            h.setName(r.GetString("HospitalName"));
            h.setCity(r.IsDBNull(r.GetOrdinal("City")) ? "" : r.GetString("City"));
            h.setStatus(r.GetString("Status"));
            h.setHospitalType(r.GetString("HospitalType"));
            h.setDoctorCount(r.GetInt32("DoctorCount"));
            h.setPatientCount(r.GetInt32("PatientCount"));
            h.setAppointmentCount(r.GetInt32("AppointmentCount"));
            h.setTotalRevenue(r.GetDecimal("TotalRevenue"));
            h.setAddress(r.IsDBNull(r.GetOrdinal("Address")) ? "" : r.GetString("Address"));
            h.setCountry(r.IsDBNull(r.GetOrdinal("Country")) ? "Pakistan" : r.GetString("Country"));
            h.setPhone(r.IsDBNull(r.GetOrdinal("Phone")) ? "" : r.GetString("Phone"));
            h.setEmail(r.IsDBNull(r.GetOrdinal("Email")) ? "" : r.GetString("Email"));
            h.setLicenseNumber(r.IsDBNull(r.GetOrdinal("LicenseNumber")) ? "" : r.GetString("LicenseNumber"));
            h.setBedCapacity(r.IsDBNull(r.GetOrdinal("BedCapacity")) ? 0 : r.GetInt32("BedCapacity"));
            h.setCreatedAt(r.GetDateTime("CreatedAt"));
            h.setCreatedBySuperAdmin(r.GetBoolean("CreatedBySuperAdmin"));
            h.setLogoUrl(r.IsDBNull(r.GetOrdinal("LogoUrl")) ? "" : r.GetString("LogoUrl"));
            return h;
        }

        private static HospitalRequest ReadRequest(MySqlDataReader r)
        {
            var req = new HospitalRequest();
            req.setRequestId(r.GetInt32("RequestId"));
            req.setHospitalName(r.GetString("HospitalName"));
            req.setAddress(r.IsDBNull(r.GetOrdinal("Address")) ? "" : r.GetString("Address"));
            req.setCity(r.IsDBNull(r.GetOrdinal("City")) ? "" : r.GetString("City"));
            req.setCountry(r.IsDBNull(r.GetOrdinal("Country")) ? "Pakistan" : r.GetString("Country"));
            req.setPhone(r.IsDBNull(r.GetOrdinal("Phone")) ? "" : r.GetString("Phone"));
            req.setRequesterEmail(r.GetString("RequesterEmail"));
            req.setRequesterName(r.GetString("RequesterName"));
            req.setRequesterCNIC(r.GetString("RequesterCNIC"));
            req.setLicenseNumber(r.GetString("LicenseNumber"));
            req.setHospitalType(r.GetString("HospitalType"));
            req.setBedCapacity(r.IsDBNull(r.GetOrdinal("BedCapacity")) ? 0 : r.GetInt32("BedCapacity"));
            req.setYearsOperating(r.IsDBNull(r.GetOrdinal("YearsOperating")) ? 0 : r.GetInt32("YearsOperating"));
            req.setJustification(r.IsDBNull(r.GetOrdinal("Justification")) ? "" : r.GetString("Justification"));
            req.setStatus(r.GetString("Status"));
            req.setRejectionReason(r.IsDBNull(r.GetOrdinal("RejectionReason")) ? "" : r.GetString("RejectionReason"));
            req.setReviewedBy(r.IsDBNull(r.GetOrdinal("ReviewedBy")) ? 0 : r.GetInt32("ReviewedBy"));
            req.setReviewedAt(r.IsDBNull(r.GetOrdinal("ReviewedAt")) ? null : r.GetDateTime("ReviewedAt"));
            req.setSubmittedAt(r.GetDateTime("SubmittedAt"));
            return req;
        }

        private static void BindHospitalParams(MySqlCommand cmd, Hospital h)
        {
            cmd.Parameters.AddWithValue("@n", h.getName());
            cmd.Parameters.AddWithValue("@a", h.getAddress());
            cmd.Parameters.AddWithValue("@c", h.getCity());
            cmd.Parameters.AddWithValue("@co", h.getCountry());
            cmd.Parameters.AddWithValue("@ph", h.getPhone());
            cmd.Parameters.AddWithValue("@em", h.getEmail());
            cmd.Parameters.AddWithValue("@lic", h.getLicenseNumber());
            cmd.Parameters.AddWithValue("@bed", h.getBedCapacity());
            cmd.Parameters.AddWithValue("@type", h.getHospitalType());
            cmd.Parameters.AddWithValue("@st", h.getStatus());
            cmd.Parameters.AddWithValue("@logo", string.IsNullOrEmpty(h.getLogoUrl()) ? DBNull.Value : h.getLogoUrl());
        }

        private static void BindRequestParams(MySqlCommand cmd, HospitalRequest req)
        {
            cmd.Parameters.AddWithValue("@hn", req.getHospitalName());
            cmd.Parameters.AddWithValue("@a", req.getAddress());
            cmd.Parameters.AddWithValue("@c", req.getCity());
            cmd.Parameters.AddWithValue("@co", req.getCountry());
            cmd.Parameters.AddWithValue("@ph", req.getPhone());
            cmd.Parameters.AddWithValue("@em", req.getRequesterEmail());
            cmd.Parameters.AddWithValue("@rn", req.getRequesterName());
            cmd.Parameters.AddWithValue("@cnic", req.getRequesterCNIC());
            cmd.Parameters.AddWithValue("@lic", req.getLicenseNumber());
            cmd.Parameters.AddWithValue("@type", req.getHospitalType());
            cmd.Parameters.AddWithValue("@bed", req.getBedCapacity());
            cmd.Parameters.AddWithValue("@years", req.getYearsOperating());
            cmd.Parameters.AddWithValue("@just", req.getJustification());
        }

        private static int ScalarInt(MySqlConnection con, string sql, params (string name, object value)[] ps)
        {
            var cmd = new MySqlCommand(sql, con);
            foreach (var (name, value) in ps) cmd.Parameters.AddWithValue(name, value);
            return Convert.ToInt32(cmd.ExecuteScalar());
        }

        private static decimal ScalarDecimal(MySqlConnection con, string sql)
        {
            var obj = new MySqlCommand(sql, con).ExecuteScalar();
            return obj == null || obj == DBNull.Value ? 0 : Convert.ToDecimal(obj);
        }
    }
}
