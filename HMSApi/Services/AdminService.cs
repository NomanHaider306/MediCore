using HMSApi.Helpers;
using HMSApi.Models;
using MySql.Data.MySqlClient;

namespace HMSApi.Services
{
    public class AdminService
    {
        private readonly DB db = new DB();

        public Admin? Login(string name, string password)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("SELECT * FROM Admins WHERE Name=@n AND Password=@p", con);
            cmd.Parameters.AddWithValue("@n", name);
            cmd.Parameters.AddWithValue("@p", password);
            var r = cmd.ExecuteReader();
            if (r.Read())
            {
                var a = new Admin();
                a.setAdminId(r.GetInt32("AdminId"));
                a.setName(r.GetString("Name"));
                return a;
            }
            return null;
        }

        // ── Doctors ──────────────────────────────────────────────
        public bool AddDoctor(Doctor doctor)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "INSERT INTO Doctors(Name,Email,Password,Specialty,Timings,ConsultationFee) VALUES(@n,@e,@p,@s,@t,@f)";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@n", doctor.getName());
            cmd.Parameters.AddWithValue("@e", doctor.getEmail());
            cmd.Parameters.AddWithValue("@p", doctor.getPassword());
            cmd.Parameters.AddWithValue("@s", doctor.getSpecialty());
            cmd.Parameters.AddWithValue("@t", doctor.getAvailability());
            cmd.Parameters.AddWithValue("@f", doctor.getConsultationFee());
            return cmd.ExecuteNonQuery() > 0;
        }

        public bool RemoveDoctor(int doctorId)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("DELETE FROM Doctors WHERE DoctorId=@id", con);
            cmd.Parameters.AddWithValue("@id", doctorId);
            return cmd.ExecuteNonQuery() > 0;
        }

        public List<Doctor> GetAllDoctors()
        {
            var list = new List<Doctor>();
            using var con = db.GetConnection();
            con.Open();
            var r = new MySqlCommand("SELECT * FROM Doctors", con).ExecuteReader();
            while (r.Read())
            {
                var d = new Doctor();
                d.setDocId(r.GetInt32("DoctorId"));
                d.setName(r.GetString("Name"));
                d.setEmail(r.GetString("Email"));
                d.setSpecialty(r.GetString("Specialty"));
                d.setAvailability(r.GetString("Timings"));
                d.setConsultationFee(r.IsDBNull(r.GetOrdinal("ConsultationFee")) ? 0 : r.GetDecimal("ConsultationFee"));
                list.Add(d);
            }
            return list;
        }

        // ── Pharmacists ──────────────────────────────────────────
        public bool AddPharmacist(Pharmacist ph)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "INSERT INTO Pharmacists(Name,Email,Password) VALUES(@n,@e,@p)";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@n", ph.getName());
            cmd.Parameters.AddWithValue("@e", ph.getEmail());
            cmd.Parameters.AddWithValue("@p", ph.getPassword());
            return cmd.ExecuteNonQuery() > 0;
        }

        public bool RemovePharmacist(int id)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("DELETE FROM Pharmacists WHERE PharmacistId=@id", con);
            cmd.Parameters.AddWithValue("@id", id);
            return cmd.ExecuteNonQuery() > 0;
        }

        public List<Pharmacist> GetAllPharmacists()
        {
            var list = new List<Pharmacist>();
            using var con = db.GetConnection();
            con.Open();
            var r = new MySqlCommand("SELECT * FROM Pharmacists", con).ExecuteReader();
            while (r.Read())
            {
                var p = new Pharmacist();
                p.setPharmacistId(r.GetInt32("PharmacistId"));
                p.setName(r.GetString("Name"));
                p.setEmail(r.GetString("Email"));
                list.Add(p);
            }
            return list;
        }

        // ── Receptionists ────────────────────────────────────────
        public bool AddReceptionist(Receptionist rec)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "INSERT INTO Receptionists(Name,Email,Password) VALUES(@n,@e,@p)";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@n", rec.getName());
            cmd.Parameters.AddWithValue("@e", rec.getEmail());
            cmd.Parameters.AddWithValue("@p", rec.getPassword());
            return cmd.ExecuteNonQuery() > 0;
        }

        public bool RemoveReceptionist(int id)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("DELETE FROM Receptionists WHERE ReceptionistId=@id", con);
            cmd.Parameters.AddWithValue("@id", id);
            return cmd.ExecuteNonQuery() > 0;
        }

        public List<Receptionist> GetAllReceptionists()
        {
            var list = new List<Receptionist>();
            using var con = db.GetConnection();
            con.Open();
            var r = new MySqlCommand("SELECT * FROM Receptionists", con).ExecuteReader();
            while (r.Read())
            {
                var rec = new Receptionist();
                rec.setReceptionistId(r.GetInt32("ReceptionistId"));
                rec.setName(r.GetString("Name"));
                rec.setEmail(r.GetString("Email"));
                list.Add(rec);
            }
            return list;
        }

        // ── Revenue Report ────────────────────────────────────────
        public List<object> GetRevenueReport()
        {
            var list = new List<object>();
            using var con = db.GetConnection();
            con.Open();
            string q = @"SELECT r.RevenueId, r.AppointmentId, r.Amount, r.Date,
                                a.PatientName, d.Name AS DoctorName
                         FROM Revenue r
                         JOIN Appointments a ON r.AppointmentId = a.AppointmentId
                         JOIN Doctors      d ON a.DoctorId      = d.DoctorId
                         ORDER BY r.Date DESC";
            var r2 = new MySqlCommand(q, con).ExecuteReader();
            while (r2.Read())
            {
                list.Add(new
                {
                    revenueId     = r2.GetInt32("RevenueId"),
                    appointmentId = r2.GetInt32("AppointmentId"),
                    amount        = r2.GetDecimal("Amount"),
                    date          = r2.GetDateTime("Date").ToString("yyyy-MM-dd"),
                    patientName   = r2.GetString("PatientName"),
                    doctorName    = r2.GetString("DoctorName")
                });
            }
            return list;
        }

        public object GetRevenueAnalytics()
        {
            using var con = db.GetConnection();
            con.Open();

            var dailyCmd = new MySqlCommand(@"
                SELECT DATE(r.Date) AS Day, SUM(r.Amount) AS Total
                FROM Revenue r
                WHERE r.Date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                GROUP BY DATE(r.Date)
                ORDER BY Day ASC", con);

            var dailyRevenue = new List<object>();
            using (var reader = dailyCmd.ExecuteReader())
                while (reader.Read())
                    dailyRevenue.Add(new { day = reader.GetDateTime("Day").ToString("MMM dd"), total = reader.GetDecimal("Total") });

            var specialtyCmd = new MySqlCommand(@"
                SELECT d.Specialty, SUM(r.Amount) AS Total, COUNT(*) AS Appointments
                FROM Revenue r
                JOIN Appointments a ON r.AppointmentId = a.AppointmentId
                JOIN Doctors d ON a.DoctorId = d.DoctorId
                GROUP BY d.Specialty
                ORDER BY Total DESC", con);

            var bySpecialty = new List<object>();
            using (var reader = specialtyCmd.ExecuteReader())
                while (reader.Read())
                    bySpecialty.Add(new { specialty = reader.GetString("Specialty"), total = reader.GetDecimal("Total"), appointments = reader.GetInt32("Appointments") });

            var topDoctorsCmd = new MySqlCommand(@"
                SELECT d.Name, d.Specialty, SUM(r.Amount) AS Total, COUNT(*) AS Appointments
                FROM Revenue r
                JOIN Appointments a ON r.AppointmentId = a.AppointmentId
                JOIN Doctors d ON a.DoctorId = d.DoctorId
                GROUP BY d.DoctorId, d.Name, d.Specialty
                ORDER BY Total DESC
                LIMIT 5", con);

            var topDoctors = new List<object>();
            using (var reader = topDoctorsCmd.ExecuteReader())
                while (reader.Read())
                    topDoctors.Add(new { name = reader.GetString("Name"), specialty = reader.GetString("Specialty"), total = reader.GetDecimal("Total"), appointments = reader.GetInt32("Appointments") });

            var peakCmd = new MySqlCommand(@"
                SELECT HOUR(Date) AS Hour, COUNT(*) AS Count
                FROM Appointments
                GROUP BY HOUR(Date)
                ORDER BY Hour", con);

            var peakHours = new List<object>();
            using (var reader = peakCmd.ExecuteReader())
                while (reader.Read())
                    peakHours.Add(new { hour = reader.GetInt32("Hour"), count = reader.GetInt32("Count") });

            var summaryCmd = new MySqlCommand(@"
                SELECT 
                    SUM(Amount) AS TotalRevenue,
                    COUNT(*) AS TotalTransactions,
                    AVG(Amount) AS AvgPerAppointment
                FROM Revenue", con);
            using var sReader = summaryCmd.ExecuteReader();
            decimal totalRevenue = 0; int totalTx = 0; decimal avg = 0;
            if (sReader.Read())
            {
                totalRevenue = sReader.IsDBNull(0) ? 0 : sReader.GetDecimal(0);
                totalTx = sReader.IsDBNull(1) ? 0 : sReader.GetInt32(1);
                avg = sReader.IsDBNull(2) ? 0 : sReader.GetDecimal(2);
            }

            return new { dailyRevenue, bySpecialty, topDoctors, peakHours, summary = new { totalRevenue, totalTx, avgPerAppointment = avg } };
        }
    }
}
