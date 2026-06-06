using SendGrid;
using SendGrid.Helpers.Mail;

namespace HMSApi.Helpers
{
    public class SendGridEmailService
    {
        private readonly string _apiKey;
        private readonly string _fromEmail;
        private readonly string _fromName;
        private readonly string _frontendUrl;

        public SendGridEmailService()
        {
            _apiKey = Environment.GetEnvironmentVariable("SENDGRID_API_KEY") ?? "";
            _fromEmail = Environment.GetEnvironmentVariable("SENDGRID_FROM_EMAIL") ?? "noreply@medicore.health";
            _fromName = Environment.GetEnvironmentVariable("SENDGRID_FROM_NAME") ?? "MediCore HMS";
            _frontendUrl = Environment.GetEnvironmentVariable("FRONTEND_URL") ?? "http://localhost:5173";
        }

        public async Task SendCredentialsEmailAsync(
            string toEmail, string toName, string hospitalName,
            string adminName, string adminEmail, string adminPassword)
        {
            if (string.IsNullOrWhiteSpace(_apiKey))
                throw new InvalidOperationException("SENDGRID_API_KEY is not configured.");

            var loginUrl = $"{_frontendUrl.TrimEnd('/')}/login/admin";
            var html = BuildCredentialsHtml(toName, hospitalName, adminName, adminEmail, adminPassword, loginUrl);

            var client = new SendGridClient(_apiKey);
            var from = new EmailAddress(_fromEmail, _fromName);
            var to = new EmailAddress(toEmail, toName);
            var msg = MailHelper.CreateSingleEmail(
                from, to,
                $"Your MediCore Admin Credentials — {hospitalName}",
                $"Welcome to MediCore. Hospital: {hospitalName}. Login: {loginUrl}. Username: {adminName}. Password: {adminPassword}",
                html);

            var response = await client.SendEmailAsync(msg);
            if (!response.IsSuccessStatusCode)
            {
                var body = await response.Body.ReadAsStringAsync();
                throw new InvalidOperationException($"SendGrid returned {(int)response.StatusCode}: {body}");
            }
        }

        private static string BuildCredentialsHtml(
            string toName, string hospitalName, string adminName,
            string adminEmail, string adminPassword, string loginUrl)
        {
            return $@"
<!DOCTYPE html>
<html>
<body style='font-family: Inter, Arial, sans-serif; background: #F8FAFC; padding: 40px 0; margin: 0;'>
  <div style='max-width: 560px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; border: 1px solid #E2E8F0;'>
    <div style='background: #0EA5E9; padding: 28px 32px;'>
      <h1 style='color: white; margin: 0; font-size: 24px; font-weight: 700;'>MediCore</h1>
      <p style='color: #BAE6FD; margin: 6px 0 0; font-size: 13px;'>Hospital Management Platform</p>
    </div>
    <div style='padding: 32px;'>
      <p style='color: #0F172A; font-size: 16px; font-weight: 600; margin: 0 0 8px;'>Welcome, {toName}!</p>
      <p style='color: #64748B; font-size: 14px; margin: 0 0 24px; line-height: 1.6;'>
        Your hospital request has been approved. <strong style='color: #0EA5E9;'>{hospitalName}</strong> is now live on MediCore.
      </p>
      <div style='background: #F0F9FF; border-left: 4px solid #0EA5E9; padding: 20px 24px; border-radius: 0 12px 12px 0; margin-bottom: 24px;'>
        <p style='color: #64748B; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; margin: 0 0 12px;'>Admin Credentials</p>
        <table style='width: 100%; font-size: 14px;'>
          <tr><td style='padding: 6px 0; color: #64748B; width: 120px;'>Login Name</td>
              <td style='font-family: monospace; background: #E0F2FE; padding: 8px 12px; border-radius: 8px; color: #0F172A; font-weight: 600;'>{adminName}</td></tr>
          <tr><td style='padding: 6px 0; color: #64748B;'>Admin Email</td>
              <td style='font-family: monospace; background: #E0F2FE; padding: 8px 12px; border-radius: 8px; color: #0F172A;'>{adminEmail}</td></tr>
          <tr><td style='padding: 6px 0; color: #64748B;'>Password</td>
              <td style='font-family: monospace; background: #E0F2FE; padding: 8px 12px; border-radius: 8px; color: #0F172A; font-weight: 600;'>{adminPassword}</td></tr>
        </table>
      </div>
      <a href='{loginUrl}' style='display: inline-block; background: #0EA5E9; color: white; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-weight: 600; font-size: 14px;'>
        Login to MediCore
      </a>
      <p style='color: #94A3B8; font-size: 12px; margin: 24px 0 0; line-height: 1.5;'>
        🔒 <strong>Security note:</strong> Please change your password after first login. Do not share these credentials with unauthorized personnel.
      </p>
    </div>
    <div style='background: #F8FAFC; padding: 16px 32px; border-top: 1px solid #E2E8F0; text-align: center;'>
      <p style='color: #CBD5E1; font-size: 12px; margin: 0;'>MediCore Hospital Platform © {DateTime.Now.Year}</p>
    </div>
  </div>
</body>
</html>";
        }
    }
}
