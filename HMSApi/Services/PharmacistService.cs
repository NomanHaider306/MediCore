using HMSApi.Helpers;
using HMSApi.Models;
using MySql.Data.MySqlClient;

namespace HMSApi.Services
{
    public class PharmacistService
    {
        private readonly DB db = new DB();

        public Pharmacist? Login(string email, string password)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("SELECT * FROM Pharmacists WHERE Email=@e AND Password=@p", con);
            cmd.Parameters.AddWithValue("@e", email);
            cmd.Parameters.AddWithValue("@p", password);
            var r = cmd.ExecuteReader();
            if (r.Read())
            {
                var p = new Pharmacist();
                p.setPharmacistId(r.GetInt32("PharmacistId"));
                p.setName(r.GetString("Name"));
                p.setEmail(r.GetString("Email"));
                return p;
            }
            return null;
        }

        public List<Medicine> GetInventory()
        {
            var list = new List<Medicine>();
            using var con = db.GetConnection();
            con.Open();
            var r = new MySqlCommand("SELECT * FROM Medicines ORDER BY Name", con).ExecuteReader();
            while (r.Read())
            {
                var m = new Medicine();
                m.setMedicineId(r.GetInt32("MedicineId"));
                m.setName(r.GetString("Name"));
                m.setQuantity(r.GetInt32("Quantity"));
                m.setPrice(r.GetDecimal("Price"));
                m.setExpiryDate(r.GetDateTime("ExpiryDate"));
                list.Add(m);
            }
            return list;
        }

        public bool AddMedicine(Medicine medicine)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "INSERT INTO Medicines(Name,Quantity,Price,ExpiryDate) VALUES(@n,@q,@p,@e)";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@n", medicine.getName());
            cmd.Parameters.AddWithValue("@q", medicine.getQuantity());
            cmd.Parameters.AddWithValue("@p", medicine.getPrice());
            cmd.Parameters.AddWithValue("@e", medicine.getExpiryDate().ToString("yyyy-MM-dd"));
            return cmd.ExecuteNonQuery() > 0;
        }

        public bool UpdateMedicine(Medicine medicine)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "UPDATE Medicines SET Name=@n, Quantity=@q, Price=@p, ExpiryDate=@e WHERE MedicineId=@id";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@n", medicine.getName());
            cmd.Parameters.AddWithValue("@q", medicine.getQuantity());
            cmd.Parameters.AddWithValue("@p", medicine.getPrice());
            cmd.Parameters.AddWithValue("@e", medicine.getExpiryDate().ToString("yyyy-MM-dd"));
            cmd.Parameters.AddWithValue("@id", medicine.getMedicineId());
            return cmd.ExecuteNonQuery() > 0;
        }

        public bool RemoveMedicine(int id)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("DELETE FROM Medicines WHERE MedicineId=@id", con);
            cmd.Parameters.AddWithValue("@id", id);
            return cmd.ExecuteNonQuery() > 0;
        }

        public List<Medicine> GetExpiryAlerts(int daysAhead = 30, bool expiredOnly = false)
        {
            var list = new List<Medicine>();
            using var con = db.GetConnection();
            con.Open();
            var sql = expiredOnly
                ? "SELECT * FROM Medicines WHERE ExpiryDate < CURDATE() ORDER BY ExpiryDate ASC"
                : "SELECT * FROM Medicines WHERE ExpiryDate <= DATE_ADD(CURDATE(), INTERVAL @days DAY) ORDER BY ExpiryDate ASC";
            var cmd = new MySqlCommand(sql, con);
            if (!expiredOnly)
                cmd.Parameters.AddWithValue("@days", daysAhead);
            using var reader = cmd.ExecuteReader();
            while (reader.Read())
            {
                var m = new Medicine();
                m.setMedicineId(reader.GetInt32("MedicineId"));
                m.setName(reader.GetString("Name"));
                m.setQuantity(reader.GetInt32("Quantity"));
                m.setPrice(reader.GetDecimal("Price"));
                m.setExpiryDate(reader.GetDateTime("ExpiryDate"));
                list.Add(m);
            }
            return list;
        }

        public int GetExpiryAlertCount(int daysAhead = 30)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(
                "SELECT COUNT(*) FROM Medicines WHERE ExpiryDate <= DATE_ADD(CURDATE(), INTERVAL @days DAY)", con);
            cmd.Parameters.AddWithValue("@days", daysAhead);
            return Convert.ToInt32(cmd.ExecuteScalar());
        }
    }
}
