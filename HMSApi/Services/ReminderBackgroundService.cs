using HMSApi.Helpers;
using MySql.Data.MySqlClient;

namespace HMSApi.Services
{
    public class ReminderBackgroundService : BackgroundService
    {
        private readonly EmailService _emailService;
        private readonly ILogger<ReminderBackgroundService> _logger;

        public ReminderBackgroundService(EmailService emailService, ILogger<ReminderBackgroundService> logger)
        {
            _emailService = emailService;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("Sending reminders... Reminder background service started.");

            while (!stoppingToken.IsCancellationRequested)
            {
                var now = DateTime.Now;
                var nextRun = DateTime.Today.AddHours(8);
                if (now > nextRun) nextRun = nextRun.AddDays(1);
                await Task.Delay(nextRun - now, stoppingToken);

                await SendDailyReminders();
            }
        }

        private async Task SendDailyReminders()
        {
            _logger.LogInformation("Sending reminders for tomorrow's appointments...");

            var db = new DB();
            using var conn = db.GetConnection();
            conn.Open();

            var cmd = new MySqlCommand(@"
                SELECT a.AppointmentId, a.PatientName, a.Date,
                       p.Email AS PatientEmail,
                       d.Name AS DoctorName
                FROM Appointments a
                JOIN Patients p ON a.PatientId = p.PatientId
                JOIN Doctors d ON a.DoctorId = d.DoctorId
                WHERE DATE(a.Date) = DATE_ADD(CURDATE(), INTERVAL 1 DAY)
                  AND a.Status IN ('Pending', 'Confirmed')
                  AND a.PatientId IS NOT NULL", conn);

            using var reader = cmd.ExecuteReader();
            var reminders = new List<(string email, string patient, string doctor, DateTime date)>();
            while (reader.Read())
            {
                reminders.Add((
                    reader.GetString("PatientEmail"),
                    reader.GetString("PatientName"),
                    reader.GetString("DoctorName"),
                    reader.GetDateTime("Date")
                ));
            }
            reader.Close();

            foreach (var r in reminders)
            {
                try
                {
                    await _emailService.SendReminderAsync(r.email, r.patient, r.doctor, r.date);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Failed to send reminder to {Email}", r.email);
                }
            }
        }
    }
}
