using MySql.Data.MySqlClient;

namespace HMSApi.Helpers
{
    internal static class HospitalScope
    {
        public static int? GetDoctorHospitalId(MySqlConnection con, int doctorId)
        {
            var cmd = new MySqlCommand("SELECT HospitalId FROM Doctors WHERE DoctorId=@id", con);
            cmd.Parameters.AddWithValue("@id", doctorId);
            var result = cmd.ExecuteScalar();
            if (result == null || result == DBNull.Value) return null;
            return Convert.ToInt32(result);
        }

        public static int? ReadHospitalId(MySqlDataReader r)
        {
            var ord = r.GetOrdinal("HospitalId");
            if (r.IsDBNull(ord)) return null;
            return r.GetInt32(ord);
        }
    }
}
