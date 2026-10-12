namespace Poo_HMS.Infrastructure.Email;

public interface IEmailService
{
    Task SendOtpEmailAsync(string toEmail, string otpCode, int expireMinutes, CancellationToken cancellationToken = default);
    Task SendEmailAsync(string toEmail, string subject, string htmlBody, CancellationToken cancellationToken = default);
}
