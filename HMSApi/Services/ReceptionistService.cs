using HMSApi.Helpers;
using HMSApi.Models;
using MySql.Data.MySqlClient;

namespace HMSApi.Services
{
    public class ReceptionistService
    {
        private readonly DB db = new DB();

        public Receptionist? Login(string email, string password)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(@"
                SELECT r.*, h.Name AS HospitalName, h.Status AS HospitalStatus
                FROM Receptionists r
                LEFT JOIN Hospitals h ON h.HospitalId = r.HospitalId
                WHERE r.Email=@e AND r.Password=@p", con);
            cmd.Parameters.AddWithValue("@e", email);
            cmd.Parameters.AddWithValue("@p", password);
            var r = cmd.ExecuteReader();
            if (!r.Read()) return null;

            var hid = HospitalScope.ReadHospitalId(r);
            if (!hid.HasValue) return null;

            var status = r.IsDBNull(r.GetOrdinal("HospitalStatus")) ? "" : r.GetString("HospitalStatus");
            if (status == "Suspended") return null;

            var rec = new Receptionist();
            rec.setReceptionistId(r.GetInt32("ReceptionistId"));
            rec.setName(r.GetString("Name"));
            rec.setEmail(r.GetString("Email"));
            rec.setHospitalId(hid.Value);
            rec.setHospitalName(r.IsDBNull(r.GetOrdinal("HospitalName")) ? "" : r.GetString("HospitalName"));
            return rec;
        }

        public bool CreatePatientAccount(Patient patient)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "INSERT INTO Patients(Name,Email,Password,Phone,HospitalId) VALUES(@n,@e,@p,@ph,@hid)";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@n", patient.getName());
            cmd.Parameters.AddWithValue("@e", patient.getEmail());
            cmd.Parameters.AddWithValue("@p", patient.getPassword());
            cmd.Parameters.AddWithValue("@ph", patient.getPhone());
            cmd.Parameters.AddWithValue("@hid", patient.getHospitalId());
            return cmd.ExecuteNonQuery() > 0;
        }

        public bool AddAppointment(Appointment appointment)
        {
            using var con = db.GetConnection();
            con.Open();

            int hospitalId = appointment.getHospitalId();
            if (hospitalId <= 0)
            {
                var hid = HospitalScope.GetDoctorHospitalId(con, appointment.getDoctorId());
                if (!hid.HasValue) return false;
                hospitalId = hid.Value;
            }

            string q = @"INSERT INTO Appointments(DoctorId,PatientId,PatientName,Date,Status,Notes,Fee,HospitalId)
                         VALUES(@did,@pid,@pn,@dt,@st,@no,@fe,@hid)";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@did", appointment.getDoctorId());
            int pid = appointment.getPatientId();
            cmd.Parameters.AddWithValue("@pid", pid > 0 ? (object)pid : DBNull.Value);
            cmd.Parameters.AddWithValue("@pn", appointment.getPatientName());
            cmd.Parameters.AddWithValue("@dt", appointment.getDate());
            cmd.Parameters.AddWithValue("@st", "Pending");
            cmd.Parameters.AddWithValue("@no", appointment.getNotes());
            cmd.Parameters.AddWithValue("@fe", appointment.getFee());
            cmd.Parameters.AddWithValue("@hid", hospitalId);

            var result = cmd.ExecuteNonQuery() > 0;
            if (result)
            {
                int newId = (int)cmd.LastInsertedId;
                InsertRevenue(con, newId, appointment.getFee(), hospitalId);
            }
            return result;
        }

        private void InsertRevenue(MySqlConnection con, int appointmentId, decimal amount, int hospitalId)
        {
            string q = "INSERT INTO Revenue(AppointmentId,Amount,Date,HospitalId) VALUES(@aid,@am,@dt,@hid)";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@aid", appointmentId);
            cmd.Parameters.AddWithValue("@am", amount);
            cmd.Parameters.AddWithValue("@dt", DateTime.Today);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            cmd.ExecuteNonQuery();
        }

        public bool CancelAppointment(int appointmentId)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("UPDATE Appointments SET Status='Cancelled' WHERE AppointmentId=@id", con);
            cmd.Parameters.AddWithValue("@id", appointmentId);
            return cmd.ExecuteNonQuery() > 0;
        }

        public bool UpdateAppointmentStatus(int appointmentId, string status)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("UPDATE Appointments SET Status=@s WHERE AppointmentId=@id", con);
            cmd.Parameters.AddWithValue("@s", status);
            cmd.Parameters.AddWithValue("@id", appointmentId);
            return cmd.ExecuteNonQuery() > 0;
        }

        public List<PatientHistory> GetAllPatientHistory(int hospitalId)
        {
            var list = new List<PatientHistory>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("SELECT * FROM PatientHistory WHERE HospitalId=@hid ORDER BY Date DESC", con);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            var r = cmd.ExecuteReader();
            while (r.Read())
                list.Add(MapHistory(r));
            return list;
        }

        public List<PatientHistory> GetPatientHistory(int patientId, int hospitalId)
        {
            var list = new List<PatientHistory>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(
                "SELECT * FROM PatientHistory WHERE PatientId=@id AND HospitalId=@hid ORDER BY Date DESC", con);
            cmd.Parameters.AddWithValue("@id", patientId);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            var r = cmd.ExecuteReader();
            while (r.Read())
                list.Add(MapHistory(r));
            return list;
        }

        public bool AddPatientHistory(PatientHistory history)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "INSERT INTO PatientHistory(PatientId,DoctorId,Date,Diagnosis,Prescription,HospitalId) VALUES(@pid,@did,@dt,@dg,@pr,@hid)";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@pid", history.getPatientId());
            cmd.Parameters.AddWithValue("@did", history.getDoctorId());
            cmd.Parameters.AddWithValue("@dt", history.getDate());
            cmd.Parameters.AddWithValue("@dg", history.getDiagnosis());
            cmd.Parameters.AddWithValue("@pr", history.getPrescription());
            cmd.Parameters.AddWithValue("@hid", history.getHospitalId());
            return cmd.ExecuteNonQuery() > 0;
        }

        public List<Appointment> GetAppointmentsByHospital(int hospitalId)
        {
            var list = new List<Appointment>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("SELECT * FROM Appointments WHERE HospitalId=@hid ORDER BY Date DESC", con);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            var r = cmd.ExecuteReader();
            while (r.Read())
                list.Add(MapAppointment(r));
            return list;
        }

        private static PatientHistory MapHistory(MySqlDataReader r)
        {
            var h = new PatientHistory();
            h.setHistoryId(r.GetInt32("HistoryId"));
            h.setPatientId(r.GetInt32("PatientId"));
            h.setDoctorId(r.GetInt32("DoctorId"));
            h.setDate(r.GetDateTime("Date"));
            h.setDiagnosis(r.IsDBNull(r.GetOrdinal("Diagnosis")) ? "" : r.GetString("Diagnosis"));
            h.setPrescription(r.IsDBNull(r.GetOrdinal("Prescription")) ? "" : r.GetString("Prescription"));
            var hid = HospitalScope.ReadHospitalId(r);
            if (hid.HasValue) h.setHospitalId(hid.Value);
            return h;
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
