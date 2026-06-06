namespace HMSApi.Models
{
    public class Receptionist
    {
        private int receptionistId;
        private string name = string.Empty;
        private string email = string.Empty;
        private string password = string.Empty;

        public void setReceptionistId(int id) { receptionistId = id; }
        public void setName(string n) { name = n; }
        public void setEmail(string e) { email = e; }
        public void setPassword(string p) { password = p; }

        public int getReceptionistId() => receptionistId;
        public string getName() => name;
        public string getEmail() => email;
        public string getPassword() => password;
    }
}
