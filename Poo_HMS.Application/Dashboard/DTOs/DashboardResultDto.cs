namespace Poo_HMS.Application.Dashboard.DTOs;

public class DashboardResultDto<T>
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public T? Data { get; set; }
}
