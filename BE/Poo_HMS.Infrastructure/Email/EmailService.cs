using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net;
using System.Net.Mail;

namespace Poo_HMS.Infrastructure.Email;

public class EmailService : IEmailService
{
    private readonly EmailSettings _emailSettings;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
    {
        _logger = logger;
        _emailSettings = new EmailSettings
        {
            Host = configuration["EmailSettings:Host"] ?? string.Empty,
            Port = int.TryParse(configuration["EmailSettings:Port"], out var parsedPort) ? parsedPort : 587,
            SenderEmail = configuration["EmailSettings:SenderEmail"] ?? string.Empty,
            SenderName = configuration["EmailSettings:SenderName"] ?? "Poo HMS - ĂN KHỎE",
            UserName = configuration["EmailSettings:UserName"] ?? string.Empty,
            Password = configuration["EmailSettings:Password"] ?? string.Empty,
            EnableSsl = !bool.TryParse(configuration["EmailSettings:EnableSsl"], out var parsedSsl) || parsedSsl
        };

        // Support environment variables override for security (e.g. SMTP_PASSWORD, SMTP_HOST)
        var envHost = Environment.GetEnvironmentVariable("SMTP_HOST");
        if (!string.IsNullOrWhiteSpace(envHost)) _emailSettings.Host = envHost;

        var envPort = Environment.GetEnvironmentVariable("SMTP_PORT");
        if (int.TryParse(envPort, out var p)) _emailSettings.Port = p;

        var envSender = Environment.GetEnvironmentVariable("SMTP_SENDER_EMAIL");
        if (!string.IsNullOrWhiteSpace(envSender)) _emailSettings.SenderEmail = envSender;

        var envName = Environment.GetEnvironmentVariable("SMTP_SENDER_NAME");
        if (!string.IsNullOrWhiteSpace(envName)) _emailSettings.SenderName = envName;

        var envUser = Environment.GetEnvironmentVariable("SMTP_USERNAME");
        if (!string.IsNullOrWhiteSpace(envUser)) _emailSettings.UserName = envUser;

        var envPassword = Environment.GetEnvironmentVariable("SMTP_PASSWORD");
        if (!string.IsNullOrWhiteSpace(envPassword)) _emailSettings.Password = envPassword;
    }

    public async Task SendOtpEmailAsync(string toEmail, string otpCode, int expireMinutes, CancellationToken cancellationToken = default)
    {
        var subject = "Mã xác thực tài khoản - ĂN KHỎE (Poo HMS)";
        var htmlBody = $@"
<div style=""font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1e293b;"">
    <div style=""text-align: center; margin-bottom: 24px;"">
        <h1 style=""color: #134e38; margin: 0; font-size: 24px; font-weight: 700;"">ĂN KHỎE - Poo HMS</h1>
        <p style=""color: #64748b; font-size: 14px; margin-top: 4px;"">Đồng hành cùng sức khỏe và dinh dưỡng của bạn</p>
    </div>
    <div style=""padding: 20px; background-color: #f8fafc; border-radius: 8px; border-left: 4px solid #134e38; margin-bottom: 24px;"">
        <h2 style=""color: #0f172a; margin-top: 0; font-size: 18px;"">Xác thực địa chỉ Email của bạn</h2>
        <p style=""font-size: 15px; line-height: 1.6; color: #334155;"">
            Xin chào,<br/>
            Cảm ơn bạn đã đăng ký tài khoản tại <strong>ĂN KHỎE</strong>. Để hoàn tất quy trình và kích hoạt tài khoản, vui lòng sử dụng mã xác thực OTP bên dưới:
        </p>
        <div style=""text-align: center; margin: 28px 0;"">
            <span style=""display: inline-block; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #134e38; background-color: #e6f4ea; padding: 12px 28px; border-radius: 8px; border: 1px dashed #134e38;"">
                {otpCode}
            </span>
        </div>
        <p style=""font-size: 14px; color: #e11d48; margin-bottom: 0; text-align: center; font-weight: 600;"">
            ⏰ Mã xác thực này có hiệu lực trong vòng <strong>{expireMinutes} phút</strong>.
        </p>
    </div>
    <p style=""font-size: 13px; color: #64748b; line-height: 1.5;"">
        Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này hoặc liên hệ với bộ phận hỗ trợ của chúng tôi để được trợ giúp. Vui lòng không chia sẻ mã này cho bất kỳ ai.
    </p>
    <hr style=""border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;"" />
    <div style=""text-align: center; font-size: 12px; color: #94a3b8;"">
        © {DateTime.UtcNow.Year} ĂN KHỎE - Poo HMS. Bảo lưu mọi quyền.
    </div>
</div>";

        await SendEmailAsync(toEmail, subject, htmlBody, cancellationToken);
    }

    public async Task SendEmailAsync(string toEmail, string subject, string htmlBody, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(_emailSettings.Host))
        {
            _logger.LogError("SMTP Host is not configured in EmailSettings. Cannot send email to {Recipient}", toEmail);
            throw new InvalidOperationException("Email service is not configured. Missing SMTP host settings.");
        }

        if (string.IsNullOrWhiteSpace(_emailSettings.SenderEmail))
        {
            _logger.LogError("SenderEmail is not configured in EmailSettings. Cannot send email to {Recipient}", toEmail);
            throw new InvalidOperationException("Email service is not configured. Missing sender email.");
        }

        try
        {
            _logger.LogInformation(
    "SMTP SenderEmail: [{SenderEmail}]",
    _emailSettings.SenderEmail);

            _logger.LogInformation(
                "SMTP SenderName: [{SenderName}]",
                _emailSettings.SenderName);
            using var message = new MailMessage
            {
                From = new MailAddress(_emailSettings.SenderEmail, _emailSettings.SenderName),
                Subject = subject,
                Body = htmlBody,
                IsBodyHtml = true
            };

            message.To.Add(toEmail);

            // Initialize SmtpClient with timeout and credential validation
            using var client = new SmtpClient(_emailSettings.Host, _emailSettings.Port)
            {
                EnableSsl = _emailSettings.EnableSsl,
                DeliveryMethod = SmtpDeliveryMethod.Network,
                UseDefaultCredentials = false,
                Timeout = 20000 // 20 seconds
            };

            if (string.IsNullOrWhiteSpace(_emailSettings.UserName) || string.IsNullOrWhiteSpace(_emailSettings.Password))
            {
                _logger.LogError("SMTP credentials are not configured. Cannot send email to {Recipient}", toEmail);
                throw new InvalidOperationException("SMTP credentials missing.");
            }
            client.Credentials = new NetworkCredential(_emailSettings.UserName, _emailSettings.Password);

            cancellationToken.ThrowIfCancellationRequested();
            await client.SendMailAsync(message, cancellationToken);

            _logger.LogInformation("Email successfully dispatched to {Recipient} with subject '{Subject}'", toEmail, subject);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {Recipient}. Reason: {ErrorMessage}", toEmail, ex.Message);
            throw;
        }
    }
}
