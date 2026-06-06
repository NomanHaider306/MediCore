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
            var cmd = new MySqlCommand(@"
                SELECT p.*, h.Name AS HospitalName, h.Status AS HospitalStatus
                FROM Pharmacists p
                LEFT JOIN Hospitals h ON h.HospitalId = p.HospitalId
                WHERE p.Email=@e AND p.Password=@p", con);
            cmd.Parameters.AddWithValue("@e", email);
            cmd.Parameters.AddWithValue("@p", password);
            var r = cmd.ExecuteReader();
            if (!r.Read()) return null;

            var hid = HospitalScope.ReadHospitalId(r);
            if (!hid.HasValue) return null;

            var status = r.IsDBNull(r.GetOrdinal("HospitalStatus")) ? "" : r.GetString("HospitalStatus");
            if (status == "Suspended") return null;

            var p = new Pharmacist();
            p.setPharmacistId(r.GetInt32("PharmacistId"));
            p.setName(r.GetString("Name"));
            p.setEmail(r.GetString("Email"));
            p.setHospitalId(hid.Value);
            p.setHospitalName(r.IsDBNull(r.GetOrdinal("HospitalName")) ? "" : r.GetString("HospitalName"));
            return p;
        }

        public List<Medicine> GetInventory(int hospitalId)
        {
            var list = new List<Medicine>();
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("SELECT * FROM Medicines WHERE HospitalId=@hid ORDER BY Name", con);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            var r = cmd.ExecuteReader();
            while (r.Read())
                list.Add(MapMedicine(r));
            return list;
        }

        public bool AddMedicine(Medicine medicine)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "INSERT INTO Medicines(Name,Quantity,Price,ExpiryDate,HospitalId) VALUES(@n,@q,@p,@e,@hid)";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@n", medicine.getName());
            cmd.Parameters.AddWithValue("@q", medicine.getQuantity());
            cmd.Parameters.AddWithValue("@p", medicine.getPrice());
            cmd.Parameters.AddWithValue("@e", medicine.getExpiryDate().ToString("yyyy-MM-dd"));
            cmd.Parameters.AddWithValue("@hid", medicine.getHospitalId());
            return cmd.ExecuteNonQuery() > 0;
        }

        public bool UpdateMedicine(Medicine medicine)
        {
            using var con = db.GetConnection();
            con.Open();
            string q = "UPDATE Medicines SET Name=@n, Quantity=@q, Price=@p, ExpiryDate=@e WHERE MedicineId=@id AND HospitalId=@hid";
            var cmd = new MySqlCommand(q, con);
            cmd.Parameters.AddWithValue("@n", medicine.getName());
            cmd.Parameters.AddWithValue("@q", medicine.getQuantity());
            cmd.Parameters.AddWithValue("@p", medicine.getPrice());
            cmd.Parameters.AddWithValue("@e", medicine.getExpiryDate().ToString("yyyy-MM-dd"));
            cmd.Parameters.AddWithValue("@id", medicine.getMedicineId());
            cmd.Parameters.AddWithValue("@hid", medicine.getHospitalId());
            return cmd.ExecuteNonQuery() > 0;
        }

        public bool RemoveMedicine(int id, int hospitalId)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand("DELETE FROM Medicines WHERE MedicineId=@id AND HospitalId=@hid", con);
            cmd.Parameters.AddWithValue("@id", id);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            return cmd.ExecuteNonQuery() > 0;
        }

        public List<Medicine> GetExpiryAlerts(int hospitalId, int daysAhead = 30, bool expiredOnly = false)
        {
            var list = new List<Medicine>();
            using var con = db.GetConnection();
            con.Open();
            var sql = expiredOnly
                ? "SELECT * FROM Medicines WHERE HospitalId=@hid AND ExpiryDate < CURDATE() ORDER BY ExpiryDate ASC"
                : "SELECT * FROM Medicines WHERE HospitalId=@hid AND ExpiryDate <= DATE_ADD(CURDATE(), INTERVAL @days DAY) ORDER BY ExpiryDate ASC";
            var cmd = new MySqlCommand(sql, con);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            if (!expiredOnly)
                cmd.Parameters.AddWithValue("@days", daysAhead);
            using var reader = cmd.ExecuteReader();
            while (reader.Read())
                list.Add(MapMedicine(reader));
            return list;
        }

        public int GetExpiryAlertCount(int hospitalId, int daysAhead = 30)
        {
            using var con = db.GetConnection();
            con.Open();
            var cmd = new MySqlCommand(
                "SELECT COUNT(*) FROM Medicines WHERE HospitalId=@hid AND ExpiryDate <= DATE_ADD(CURDATE(), INTERVAL @days DAY)", con);
            cmd.Parameters.AddWithValue("@hid", hospitalId);
            cmd.Parameters.AddWithValue("@days", daysAhead);
            return Convert.ToInt32(cmd.ExecuteScalar());
        }

        private static Medicine MapMedicine(MySqlDataReader r)
        {
            var m = new Medicine();
            m.setMedicineId(r.GetInt32("MedicineId"));
            m.setName(r.GetString("Name"));
            m.setQuantity(r.GetInt32("Quantity"));
            m.setPrice(r.GetDecimal("Price"));
            m.setExpiryDate(r.GetDateTime("ExpiryDate"));
            var hid = HospitalScope.ReadHospitalId(r);
            if (hid.HasValue) m.setHospitalId(hid.Value);
            return m;
        }
    }
}
