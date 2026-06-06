using MySql.Data.MySqlClient;

namespace HMSApi.Helpers
{
    internal class DB
    {
        private readonly string _connectionString;

        public DB()
        {
            // Reads from environment variable in production (Railway/Render).
            // Falls back to local dev connection string if the env var is not set.
            _connectionString =
                Environment.GetEnvironmentVariable("MYSQL_CONNECTION_STRING")
                ?? "server=localhost;database=hms;uid=root;pwd=Noman.29;";
        }

        public MySqlConnection GetConnection()
        {
            return new MySqlConnection(_connectionString);
        }
    }
}
