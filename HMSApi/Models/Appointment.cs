namespace HMSApi.Models
{
    public class Appointment
    {
        private int appointmentId;
        private int doctorId;
        private int patientId;
        private string patientName = string.Empty;
        private DateTime date;
        private string status = "Pending";
        private string notes = string.Empty;
        private decimal fee;
        private int hospitalId;

        public void setAppointmentId(int id) { appointmentId = id; }
        public void setHospitalId(int id) { hospitalId = id; }
        public void setDoctorId(int id) { doctorId = id; }
        public void setPatientId(int id) { patientId = id; }
        public void setPatientName(string n) { patientName = n; }
        public void setDate(DateTime d) { date = d; }
        public void setStatus(string s) { status = s; }
        public void setNotes(string n) { notes = n; }
        public void setFee(decimal f) { fee = f; }

        public int getAppointmentId() => appointmentId;
        public int getDoctorId() => doctorId;
        public int getPatientId() => patientId;
        public string getPatientName() => patientName;
        public DateTime getDate() => date;
        public string getStatus() => status;
        public string getNotes() => notes;
        public decimal getFee() => fee;
        public int getHospitalId() => hospitalId;
    }
}
