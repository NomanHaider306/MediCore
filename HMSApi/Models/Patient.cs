namespace HMSApi.Models
{
    public class Patient
    {
        private int patientId;
        private string name = string.Empty;
        private string email = string.Empty;
        private string password = string.Empty;
        private string phone = string.Empty;
        private int hospitalId;

        public void setPatientId(int id) { patientId = id; }
        public void setHospitalId(int id) { hospitalId = id; }
        public void setName(string n) { name = n; }
        public void setEmail(string e) { email = e; }
        public void setPassword(string p) { password = p; }
        public void setPhone(string ph) { phone = ph; }

        public int getPatientId() => patientId;
        public string getName() => name;
        public string getEmail() => email;
        public string getPassword() => password;
        public string getPhone() => phone;
        public int getHospitalId() => hospitalId;
    }
}
