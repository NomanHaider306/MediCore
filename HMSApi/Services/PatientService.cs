using HMSApi.Helpers;
using HMSApi.Models;
using MySql.Data.MySqlClient;

namespace HMSApi.Services
{
    public class PatientService
    {
        private readonly DB db = new DB();
        private readonly EmailService _emailService;

        public PatientService(EmailService emailService)
        {
            _emailService = emailService;
        }

        public bool SignUp(Patient patient)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "INSERT INTO Patients(Name,Email,Password,Phone,HospitalId) VALUES(@n,@e,@p,@ph,@hid)";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@n", patient.getName());
            cmd.Parameters.AddWithValue("@e", patient.getEmail());
            cmd.Parameters.AddWithValue("@p", patient.getPassword());
            cmd.Parameters.AddWithValue("@ph", patient.getPhone());
            cmd.Parameters.AddWithValue("@hid", patient.getHospitalId() > 0 ? (object)patient.getHospitalId() : DBNull.Value);
            return cmd.ExecuteNonQuery() > 0;
        }

        public Patient? Login(string email, string password)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "SELECT * FROM Patients WHERE Email=@e AND Password=@p";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@e", email);
            cmd.Parameters.AddWithValue("@p", password);
            var r = cmd.ExecuteReader();
            if (r.Read())
            {
                var p = new Patient();
                p.setPatientId(r.GetInt32("PatientId"));
                p.setName(r.GetString("Name"));
                p.setEmail(r.GetString("Email"));
                p.setPhone(r.IsDBNull(r.GetOrdinal("Phone")) ? "" : r.GetString("Phone"));
                var hid = HospitalScope.ReadHospitalId(r);
                if (hid.HasValue) p.setHospitalId(hid.Value);
                return p;
            }
            return null;
        }

        public bool BookAppointment(Appointment appointment)
        {
            using var con = db.GetConnection();
            con.Open();

            int hospitalId = appointment.getHospitalId();
            if (hospitalId <= 0)
            {
                var hid = HospitalScope.GetDoctorHospitalId(con, appointment.getDoctorId());
                if (!hid.HasValue) return false;
                hospitalId = hid.Value;
                appointment.setHospitalId(hospitalId);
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
                if (pid > 0)
                    UpdatePatientHospital(con, pid, hospitalId);

                var details = GetAppointmentEmailDetails(con, appointment.getDoctorId(), appointment.getPatientId());
                if (details != null)
                {
                    var patientEmail = details.Value.patientEmail;
                    var doctorName = details.Value.doctorName;
                    var specialty = details.Value.specialty;
                    var patientName = appointment.getPatientName();
                    var apptDate = appointment.getDate();
                    var fee = appointment.getFee();

                    _ = Task.Run(async () =>
                    {
                        try
                        {
                            await _emailService.SendAppointmentConfirmationAsync(
                                patientEmail, patientName, doctorName, specialty, apptDate, fee);
                        }
                        catch { /* silent fail — don't break booking if email fails */ }
                    });
                }
            }
            return result;
        }

        private (string patientEmail, string doctorName, string specialty)? GetAppointmentEmailDetails(
            MySqlConnection con, int doctorId, int patientId)
        {
            string? patientEmail = null;
            if (patientId > 0)
            {
                var patientCmd = new MySqlCommand("SELECT Email FROM Patients WHERE PatientId=@id", con);
                patientCmd.Parameters.AddWithValue("@id", patientId);
                var emailObj = patientCmd.ExecuteScalar();
                if (emailObj == null || emailObj == DBNull.Value) return null;
                patientEmail = emailObj.ToString();
            }
            if (string.IsNullOrEmpty(patientEmail)) return null;

            var doctorCmd = new MySqlCommand("SELECT Name, Specialty FROM Doctors WHERE DoctorId=@id", con);
            doctorCmd.Parameters.AddWithValue("@id", doctorId);
            using var reader = doctorCmd.ExecuteReader();
            if (!reader.Read()) return null;
            return (patientEmail, reader.GetString("Name"), reader.GetString("Specialty"));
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

        private static void UpdatePatientHospital(MySqlConnection con, int patientId, int hospitalId)
        {
            var cmd = new MySqlCommand(
                "UPDATE Patients SET HospitalId=@hid WHERE PatientId=@pid AND HospitalId IS NULL", con);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            cmd.Parameters.AddWithValue("@pid", patientId);
            cmd.ExecuteNonQuery();
        }

        public bool CancelAppointment(int appointmentId, int patientId)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "UPDATE Appointments SET Status='Cancelled' WHERE AppointmentId=@id AND PatientId=@pid";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@id", appointmentId);
            cmd.Parameters.AddWithValue("@pid", patientId);
            return cmd.ExecuteNonQuery() > 0;
        }

        public List<Appointment> GetMyAppointments(int patientId)
        {
            var list = new List<Appointment>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("SELECT * FROM Appointments WHERE PatientId=@id", con);
            cmd.Parameters.AddWithValue("@id", patientId);
            var r = cmd.ExecuteReader();
            while (r.Read())
            {
                var a = new Appointment();
                a.setAppointmentId(r.GetInt32("AppointmentId"));
                a.setDoctorId(r.GetInt32("DoctorId"));
                a.setPatientId(r.GetInt32("PatientId"));
                a.setPatientName(r.GetString("PatientName"));
                a.setDate(r.GetDateTime("Date"));
                a.setStatus(r.GetString("Status"));
                a.setNotes(r.IsDBNull(r.GetOrdinal("Notes")) ? "" : r.GetString("Notes"));
                a.setFee(r.GetDecimal("Fee"));
                list.Add(a);
            }
            return list;
        }
    }
}
