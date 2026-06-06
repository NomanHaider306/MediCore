namespace HMSApi.Models
{
    public class HospitalRequest
    {
        private int requestId;
        private string hospitalName = string.Empty;
        private string address = string.Empty;
        private string city = string.Empty;
        private string country = "Pakistan";
        private string phone = string.Empty;
        private string requesterEmail = string.Empty;
        private string requesterName = string.Empty;
        private string requesterCNIC = string.Empty;
        private string licenseNumber = string.Empty;
        private string hospitalType = "Private";
        private int bedCapacity;
        private int yearsOperating;
        private string justification = string.Empty;
        private string status = "Pending";
        private string rejectionReason = string.Empty;
        private int reviewedBy;
        private DateTime? reviewedAt;
        private DateTime submittedAt;
        private int? createdHospitalId;

        public void setRequestId(int id) { requestId = id; }
        public void setHospitalName(string n) { hospitalName = n; }
        public void setAddress(string a) { address = a; }
        public void setCity(string c) { city = c; }
        public void setCountry(string c) { country = c; }
        public void setPhone(string p) { phone = p; }
        public void setRequesterEmail(string e) { requesterEmail = e; }
        public void setRequesterName(string n) { requesterName = n; }
        public void setRequesterCNIC(string c) { requesterCNIC = c; }
        public void setLicenseNumber(string l) { licenseNumber = l; }
        public void setHospitalType(string t) { hospitalType = t; }
        public void setBedCapacity(int b) { bedCapacity = b; }
        public void setYearsOperating(int y) { yearsOperating = y; }
        public void setJustification(string j) { justification = j; }
        public void setStatus(string s) { status = s; }
        public void setRejectionReason(string r) { rejectionReason = r; }
        public void setReviewedBy(int id) { reviewedBy = id; }
        public void setReviewedAt(DateTime? d) { reviewedAt = d; }
        public void setSubmittedAt(DateTime d) { submittedAt = d; }
        public void setCreatedHospitalId(int? id) { createdHospitalId = id; }

        public int getRequestId() => requestId;
        public string getHospitalName() => hospitalName;
        public string getAddress() => address;
        public string getCity() => city;
        public string getCountry() => country;
        public string getPhone() => phone;
        public string getRequesterEmail() => requesterEmail;
        public string getRequesterName() => requesterName;
        public string getRequesterCNIC() => requesterCNIC;
        public string getLicenseNumber() => licenseNumber;
        public string getHospitalType() => hospitalType;
        public int getBedCapacity() => bedCapacity;
        public int getYearsOperating() => yearsOperating;
        public string getJustification() => justification;
        public string getStatus() => status;
        public string getRejectionReason() => rejectionReason;
        public int getReviewedBy() => reviewedBy;
        public DateTime? getReviewedAt() => reviewedAt;
        public DateTime getSubmittedAt() => submittedAt;
        public int? getCreatedHospitalId() => createdHospitalId;
        public int getDaysAgo() => (DateTime.Now - submittedAt).Days;
    }
}
