namespace HMSApi.Models
{
    public class SuperAdmin
    {
        private int superAdminId;
        private string name = string.Empty;
        private string email = string.Empty;
        private string password = string.Empty;
        private DateTime createdAt;

        public void setSuperAdminId(int id) { superAdminId = id; }
        public void setName(string n) { name = n; }
        public void setEmail(string e) { email = e; }
        public void setPassword(string p) { password = p; }
        public void setCreatedAt(DateTime d) { createdAt = d; }

        public int getSuperAdminId() => superAdminId;
        public string getName() => name;
        public string getEmail() => email;
        public string getPassword() => password;
        public DateTime getCreatedAt() => createdAt;
    }
}
