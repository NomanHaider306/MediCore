using HMSApi.Helpers;
using HMSApi.Models;
using MySql.Data.MySqlClient;

namespace HMSApi.Services
{
    public class MedicineService
    {
        private readonly DB db = new DB();

        public List<Medicine> GetAll()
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
    }
}
