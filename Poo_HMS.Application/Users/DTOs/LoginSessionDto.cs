namespace Poo_HMS.Application.Users.DTOs;

public class LoginSessionDto
{
    public string SessionID { get; set; } = null!;
    public string DeviceName { get; set; } = null!;
    public string IpAddress { get; set; } = null!;
    public DateTime LastActiveAt { get; set; }
    public bool IsCurrentSession { get; set; }
}
