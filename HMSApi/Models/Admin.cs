namespace HMSApi.Models
{
    public class Admin
    {
        private int adminId;
        private string name = string.Empty;
        private string password = string.Empty;

        public void setAdminId(int id) { adminId = id; }
        public void setName(string n) { name = n; }
        public void setPassword(string p) { password = p; }

        public int getAdminId() => adminId;
        public string getName() => name;
        public string getPassword() => password;
    }
}
