namespace HMSApi.Models
{
    public class PatientHistory
    {
        private int historyId;
        private int patientId;
        private int doctorId;
        private DateTime date;
        private string diagnosis = string.Empty;
        private string prescription = string.Empty;
        private int hospitalId;

        public void setHistoryId(int id) { historyId = id; }
        public void setHospitalId(int id) { hospitalId = id; }
        public void setPatientId(int id) { patientId = id; }
        public void setDoctorId(int id) { doctorId = id; }
        public void setDate(DateTime d) { date = d; }
        public void setDiagnosis(string d) { diagnosis = d; }
        public void setPrescription(string p) { prescription = p; }

        public int getHistoryId() => historyId;
        public int getPatientId() => patientId;
        public int getDoctorId() => doctorId;
        public DateTime getDate() => date;
        public string getDiagnosis() => diagnosis;
        public string getPrescription() => prescription;
        public int getHospitalId() => hospitalId;
    }
}
