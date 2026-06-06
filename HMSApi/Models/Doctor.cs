namespace HMSApi.Models
{
    public class Doctor
    {
        private int doctorId;
        private string name = string.Empty;
        private string email = string.Empty;
        private string password = string.Empty;
        private string specialty = string.Empty;
        private string availableTimings = string.Empty;
        private decimal consultationFee;
        private int hospitalId;

        public void setDocId(int id) { doctorId = id; }
        public void setHospitalId(int id) { hospitalId = id; }
        public void setName(string n) { name = n; }
        public void setEmail(string e) { email = e; }
        public void setPassword(string p) { password = p; }
        public void setSpecialty(string s) { specialty = s; }
        public void setAvailability(string t) { availableTimings = t; }
        public void setConsultationFee(decimal f) { consultationFee = f; }

        public int getDocId() => doctorId;
        public string getName() => name;
        public string getEmail() => email;
        public string getPassword() => password;
        public string getSpecialty() => specialty;
        public string getAvailability() => availableTimings;
        public decimal getConsultationFee() => consultationFee;
        public int getHospitalId() => hospitalId;
    }
}
