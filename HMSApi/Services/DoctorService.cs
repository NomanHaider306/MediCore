using HMSApi.Helpers;
using HMSApi.Models;
using MySql.Data.MySqlClient;

namespace HMSApi.Services
{
    public class DoctorService
    {
        private readonly DB db = new DB();

        public bool SignUp(Doctor doctor)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "INSERT INTO Doctors(Name,Email,Password,Specialty,Timings,ConsultationFee,HospitalId) VALUES(@n,@e,@p,@s,@t,@f,@hid)";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@n", doctor.getName());
            cmd.Parameters.AddWithValue("@e", doctor.getEmail());
            cmd.Parameters.AddWithValue("@p", doctor.getPassword());
            cmd.Parameters.AddWithValue("@s", doctor.getSpecialty());
            cmd.Parameters.AddWithValue("@t", doctor.getAvailability());
            cmd.Parameters.AddWithValue("@f", doctor.getConsultationFee());
            cmd.Parameters.AddWithValue("@hid", doctor.getHospitalId() > 0 ? (object)doctor.getHospitalId() : DBNull.Value);
            return cmd.ExecuteNonQuery() > 0;
        }

        public Doctor? Login(string email, string password)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(@"
                SELECT d.*, h.Name AS HospitalName, h.Status AS HospitalStatus
                FROM Doctors d
                LEFT JOIN Hospitals h ON h.HospitalId = d.HospitalId
                WHERE d.Email=@e AND d.Password=@p", con);
            cmd.Parameters.AddWithValue("@e", email);
            cmd.Parameters.AddWithValue("@p", password);
            var r = cmd.ExecuteReader();
            if (!r.Read()) return null;

            var hid = HospitalScope.ReadHospitalId(r);
            if (!hid.HasValue) return null;

            var status = r.IsDBNull(r.GetOrdinal("HospitalStatus")) ? "" : r.GetString("HospitalStatus");
            if (status == "Suspended") return null;

            return MapDoctor(r, hid.Value);
        }

        public List<Doctor> GetAll()
        {
            var list = new List<Doctor>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("SELECT * FROM Doctors", con);
            var r = cmd.ExecuteReader();
            while (r.Read())
            {
                var hid = HospitalScope.ReadHospitalId(r);
                list.Add(MapDoctor(r, hid ?? 0));
            }
            return list;
        }

        public List<Doctor> GetByHospital(int hospitalId)
        {
            var list = new List<Doctor>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("SELECT * FROM Doctors WHERE HospitalId=@hid", con);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            var r = cmd.ExecuteReader();
            while (r.Read())
                list.Add(MapDoctor(r, hospitalId));
            return list;
        }

        public Doctor? GetById(int id)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("SELECT * FROM Doctors WHERE DoctorId=@id", con);
            cmd.Parameters.AddWithValue("@id", id);
            var r = cmd.ExecuteReader();
            if (!r.Read()) return null;
            var hid = HospitalScope.ReadHospitalId(r);
            return MapDoctor(r, hid ?? 0);
        }

        public int? GetHospitalId(int doctorId)
        {
            using var con = db.GetConnection();
            con.Open();
            return HospitalScope.GetDoctorHospitalId(con, doctorId);
        }

        public bool Remove(int id)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("DELETE FROM Doctors WHERE DoctorId=@id", con);
            cmd.Parameters.AddWithValue("@id", id);
            return cmd.ExecuteNonQuery() > 0;
        }

        public List<Appointment> GetAppointments(int doctorId)
        {
            var list = new List<Appointment>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("SELECT * FROM Appointments WHERE DoctorId=@id", con);
            cmd.Parameters.AddWithValue("@id", doctorId);
            var r = cmd.ExecuteReader();
            while (r.Read())
                list.Add(MapAppointment(r));
            return list;
        }

        public void UpdateAppointmentStatus(int appointmentId, string status)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("UPDATE Appointments SET Status=@s WHERE AppointmentId=@id", con);
            cmd.Parameters.AddWithValue("@s", status);
            cmd.Parameters.AddWithValue("@id", appointmentId);
            cmd.ExecuteNonQuery();
        }

        public List<string> GetBookedTimes(int doctorId, DateTime date)
        {
            var times = new List<string>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(
                "SELECT Date FROM Appointments WHERE DoctorId=@id AND DATE(Date)=@d AND Status != 'Cancelled'", con);
            cmd.Parameters.AddWithValue("@id", doctorId);
            cmd.Parameters.AddWithValue("@d", date.ToString("yyyy-MM-dd"));
            var r = cmd.ExecuteReader();
            while (r.Read())
                times.Add(r.GetDateTime("Date").ToString("HH:mm"));
            return times;
        }

        public void UpdateAppointmentNotes(int appointmentId, string notes)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("UPDATE Appointments SET Notes=@n WHERE AppointmentId=@id", con);
            cmd.Parameters.AddWithValue("@n", notes);
            cmd.Parameters.AddWithValue("@id", appointmentId);
            cmd.ExecuteNonQuery();
        }

        public void UpdateTimings(int doctorId, string timings)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("UPDATE Doctors SET Timings=@t WHERE DoctorId=@id", con);
            cmd.Parameters.AddWithValue("@t", timings);
            cmd.Parameters.AddWithValue("@id", doctorId);
            cmd.ExecuteNonQuery();
        }

        public int GetTotalAppointments(int doctorId)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("SELECT COUNT(*) FROM Appointments WHERE DoctorId=@id", con);
            cmd.Parameters.AddWithValue("@id", doctorId);
            return Convert.ToInt32(cmd.ExecuteScalar());
        }

        private static Doctor MapDoctor(MySqlDataReader r, int hospitalId)
        {
            var d = new Doctor();
            d.setDocId(r.GetInt32("DoctorId"));
            d.setName(r.GetString("Name"));
            d.setEmail(r.GetString("Email"));
            d.setSpecialty(r.GetString("Specialty"));
            d.setAvailability(r.GetString("Timings"));
            d.setConsultationFee(r.IsDBNull(r.GetOrdinal("ConsultationFee")) ? 0 : r.GetDecimal("ConsultationFee"));
            if (hospitalId > 0) d.setHospitalId(hospitalId);
            return d;
        }

        private static Appointment MapAppointment(MySqlDataReader r)
        {
            var a = new Appointment();
            a.setAppointmentId(r.GetInt32("AppointmentId"));
            a.setDoctorId(r.GetInt32("DoctorId"));
            a.setPatientId(r.IsDBNull(r.GetOrdinal("PatientId")) ? 0 : r.GetInt32("PatientId"));
            a.setPatientName(r.GetString("PatientName"));
            a.setDate(r.GetDateTime("Date"));
            a.setStatus(r.GetString("Status"));
            a.setNotes(r.IsDBNull(r.GetOrdinal("Notes")) ? "" : r.GetString("Notes"));
            a.setFee(r.GetDecimal("Fee"));
            var hid = HospitalScope.ReadHospitalId(r);
            if (hid.HasValue) a.setHospitalId(hid.Value);
            return a;
        }
    }
}
