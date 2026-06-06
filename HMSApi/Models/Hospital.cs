namespace HMSApi.Models
{
    public class Hospital
    {
        private int hospitalId;
        private string name = string.Empty;
        private string address = string.Empty;
        private string city = string.Empty;
        private string country = "Pakistan";
        private string phone = string.Empty;
        private string email = string.Empty;
        private string licenseNumber = string.Empty;
        private int bedCapacity;
        private string hospitalType = "Private";
        private string status = "Active";
        private string logoUrl = string.Empty;
        private DateTime createdAt;
        private bool createdBySuperAdmin;

        private int doctorCount;
        private int patientCount;
        private int appointmentCount;
        private decimal totalRevenue;

        public void setHospitalId(int id) { hospitalId = id; }
        public void setName(string n) { name = n; }
        public void setAddress(string a) { address = a; }
        public void setCity(string c) { city = c; }
        public void setCountry(string c) { country = c; }
        public void setPhone(string p) { phone = p; }
        public void setEmail(string e) { email = e; }
        public void setLicenseNumber(string l) { licenseNumber = l; }
        public void setBedCapacity(int b) { bedCapacity = b; }
        public void setHospitalType(string t) { hospitalType = t; }
        public void setStatus(string s) { status = s; }
        public void setLogoUrl(string u) { logoUrl = u; }
        public void setCreatedAt(DateTime d) { createdAt = d; }
        public void setCreatedBySuperAdmin(bool v) { createdBySuperAdmin = v; }
        public void setDoctorCount(int c) { doctorCount = c; }
        public void setPatientCount(int c) { patientCount = c; }
        public void setAppointmentCount(int c) { appointmentCount = c; }
        public void setTotalRevenue(decimal r) { totalRevenue = r; }

        public int getHospitalId() => hospitalId;
        public string getName() => name;
        public string getAddress() => address;
        public string getCity() => city;
        public string getCountry() => country;
        public string getPhone() => phone;
        public string getEmail() => email;
        public string getLicenseNumber() => licenseNumber;
        public int getBedCapacity() => bedCapacity;
        public string getHospitalType() => hospitalType;
        public string getStatus() => status;
        public string getLogoUrl() => logoUrl;
        public DateTime getCreatedAt() => createdAt;
        public bool getCreatedBySuperAdmin() => createdBySuperAdmin;
        public int getDoctorCount() => doctorCount;
        public int getPatientCount() => patientCount;
        public int getAppointmentCount() => appointmentCount;
        public decimal getTotalRevenue() => totalRevenue;
    }
}
