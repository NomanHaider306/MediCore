using MailKit.Net.Smtp;
using MimeKit;

namespace HMSApi.Helpers
{
    public class EmailService
    {
        private readonly string _smtpHost = "smtp.gmail.com";
        private readonly int _smtpPort = 587;
        private readonly string _senderEmail = Environment.GetEnvironmentVariable("SMTP_EMAIL") ?? "your-email@gmail.com";
        private readonly string _senderPassword = Environment.GetEnvironmentVariable("SMTP_PASSWORD") ?? "your-app-password";

        public async Task SendAppointmentConfirmationAsync(string toEmail, string patientName, string doctorName, string specialty, DateTime appointmentDate, decimal fee)
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress("MediCore HMS", _senderEmail));
            message.To.Add(new MailboxAddress(patientName, toEmail));
            message.Subject = "Appointment Confirmed — MediCore";

            var bodyBuilder = new BodyBuilder();
            bodyBuilder.HtmlBody = BuildConfirmationEmailHtml(patientName, doctorName, specialty, appointmentDate, fee);
            message.Body = bodyBuilder.ToMessageBody();

            using var client = new SmtpClient();
            await client.ConnectAsync(_smtpHost, _smtpPort, MailKit.Security.SecureSocketOptions.StartTls);
            await client.AuthenticateAsync(_senderEmail, _senderPassword);
            await client.SendAsync(message);
            await client.DisconnectAsync(true);
        }

        public async Task SendReminderAsync(string toEmail, string patientName, string doctorName, DateTime appointmentDate)
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress("MediCore HMS", _senderEmail));
            message.To.Add(new MailboxAddress(patientName, toEmail));
            message.Subject = "Appointment Reminder — Tomorrow at MediCore";

            var bodyBuilder = new BodyBuilder();
            bodyBuilder.HtmlBody = BuildReminderEmailHtml(patientName, doctorName, appointmentDate);
            message.Body = bodyBuilder.ToMessageBody();

            using var client = new SmtpClient();
            await client.ConnectAsync(_smtpHost, _smtpPort, MailKit.Security.SecureSocketOptions.StartTls);
            await client.AuthenticateAsync(_senderEmail, _senderPassword);
            await client.SendAsync(message);
            await client.DisconnectAsync(true);
        }

        private string BuildConfirmationEmailHtml(string patientName, string doctorName, string specialty, DateTime date, decimal fee)
        {
            return $@"
        <!DOCTYPE html>
        <html>
        <body style='font-family: Inter, Arial, sans-serif; background: #F8FAFC; padding: 40px 0;'>
          <div style='max-width: 540px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; border: 1px solid #E2E8F0;'>
            <div style='background: #0EA5E9; padding: 28px 32px;'>
              <h1 style='color: white; margin: 0; font-size: 22px; font-weight: 700;'>MediCore</h1>
              <p style='color: #BAE6FD; margin: 4px 0 0; font-size: 13px;'>Healthcare Management System</p>
            </div>
            <div style='padding: 32px;'>
              <p style='color: #0F172A; font-size: 16px; font-weight: 600; margin: 0 0 8px;'>Appointment Confirmed ✓</p>
              <p style='color: #64748B; font-size: 14px; margin: 0 0 24px;'>Hello {patientName}, your appointment has been successfully booked.</p>
              <div style='background: #F0F9FF; border-left: 4px solid #0EA5E9; padding: 16px 20px; border-radius: 0 8px 8px 0; margin-bottom: 24px;'>
                <table style='width: 100%; font-size: 14px; color: #334155;'>
                  <tr><td style='padding: 4px 0; color: #64748B;'>Doctor</td><td style='font-weight: 600;'>Dr. {doctorName}</td></tr>
                  <tr><td style='padding: 4px 0; color: #64748B;'>Specialty</td><td>{specialty}</td></tr>
                  <tr><td style='padding: 4px 0; color: #64748B;'>Date & Time</td><td style='font-weight: 600;'>{date:dddd, dd MMM yyyy — hh:mm tt}</td></tr>
                  <tr><td style='padding: 4px 0; color: #64748B;'>Fee</td><td style='font-weight: 600; color: #0EA5E9;'>PKR {fee:N0}</td></tr>
                </table>
              </div>
              <p style='color: #94A3B8; font-size: 12px;'>Please arrive 10 minutes before your scheduled time. Bring a valid ID and any previous medical records.</p>
            </div>
            <div style='background: #F8FAFC; padding: 16px 32px; border-top: 1px solid #E2E8F0; text-align: center;'>
              <p style='color: #CBD5E1; font-size: 12px; margin: 0;'>MediCore Hospital © {DateTime.Now.Year} — medicore.health</p>
            </div>
          </div>
        </body>
        </html>";
        }

        private string BuildReminderEmailHtml(string patientName, string doctorName, DateTime date)
        {
            return $@"
        <!DOCTYPE html>
        <html>
        <body style='font-family: Inter, Arial, sans-serif; background: #F8FAFC; padding: 40px 0;'>
          <div style='max-width: 540px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; border: 1px solid #E2E8F0;'>
            <div style='background: #14B8A6; padding: 28px 32px;'>
              <h1 style='color: white; margin: 0; font-size: 22px; font-weight: 700;'>MediCore</h1>
              <p style='color: #CCFBF1; margin: 4px 0 0; font-size: 13px;'>Appointment Reminder</p>
            </div>
            <div style='padding: 32px;'>
              <p style='color: #0F172A; font-size: 16px; font-weight: 600; margin: 0 0 8px;'>⏰ Your appointment is tomorrow</p>
              <p style='color: #64748B; font-size: 14px; margin: 0 0 24px;'>Hi {patientName}, just a friendly reminder about your upcoming visit.</p>
              <div style='background: #F0FDFA; border-left: 4px solid #14B8A6; padding: 16px 20px; border-radius: 0 8px 8px 0; margin-bottom: 24px;'>
                <table style='width: 100%; font-size: 14px; color: #334155;'>
                  <tr><td style='padding: 4px 0; color: #64748B;'>Doctor</td><td style='font-weight: 600;'>Dr. {doctorName}</td></tr>
                  <tr><td style='padding: 4px 0; color: #64748B;'>When</td><td style='font-weight: 600;'>{date:dddd, dd MMM yyyy — hh:mm tt}</td></tr>
                </table>
              </div>
              <p style='color: #94A3B8; font-size: 12px;'>If you need to cancel, please log in to MediCore and cancel at least 2 hours before your appointment.</p>
            </div>
          </div>
        </body>
        </html>";
        }
    }
}
