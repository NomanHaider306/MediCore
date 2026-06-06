namespace HMSApi.Models
{
    public class Admin
    {
        private int adminId;
        private string name = string.Empty;
        private string password = string.Empty;
        private int hospitalId;
        private string hospitalName = string.Empty;

        public void setAdminId(int id) { adminId = id; }
        public void setName(string n) { name = n; }
        public void setPassword(string p) { password = p; }
        public void setHospitalId(int id) { hospitalId = id; }
        public void setHospitalName(string n) { hospitalName = n; }

        public int getAdminId() => adminId;
        public string getName() => name;
        public string getPassword() => password;
        public int getHospitalId() => hospitalId;
        public string getHospitalName() => hospitalName;
    }
}
