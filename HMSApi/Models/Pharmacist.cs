namespace HMSApi.Models
{
    public class Pharmacist
    {
        private int pharmacistId;
        private string name = string.Empty;
        private string email = string.Empty;
        private string password = string.Empty;
        private int hospitalId;
        private string hospitalName = string.Empty;

        public void setPharmacistId(int id) { pharmacistId = id; }
        public void setHospitalId(int id) { hospitalId = id; }
        public void setHospitalName(string n) { hospitalName = n; }
        public void setName(string n) { name = n; }
        public void setEmail(string e) { email = e; }
        public void setPassword(string p) { password = p; }

        public int getPharmacistId() => pharmacistId;
        public string getName() => name;
        public string getEmail() => email;
        public string getPassword() => password;
        public int getHospitalId() => hospitalId;
        public string getHospitalName() => hospitalName;
    }
}
