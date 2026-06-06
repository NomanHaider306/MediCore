namespace HMSApi.Models
{
    public class Medicine
    {
        private int medicineId;
        private string name = string.Empty;
        private int quantity;
        private decimal price;
        private DateTime expiryDate;
        private int hospitalId;

        public void setMedicineId(int id) { medicineId = id; }
        public void setHospitalId(int id) { hospitalId = id; }
        public void setName(string n) { name = n; }
        public void setQuantity(int q) { quantity = q; }
        public void setPrice(decimal p) { price = p; }
        public void setExpiryDate(DateTime d) { expiryDate = d; }

        public int getMedicineId() => medicineId;
        public string getName() => name;
        public int getQuantity() => quantity;
        public decimal getPrice() => price;
        public DateTime getExpiryDate() => expiryDate;
        public int getHospitalId() => hospitalId;
    }
}
