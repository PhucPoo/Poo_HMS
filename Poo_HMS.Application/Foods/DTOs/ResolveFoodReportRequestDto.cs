namespace Poo_HMS.Application.Foods.DTOs;

public class ResolveFoodReportRequestDto
{
    public string Status { get; set; } = "Resolved";
    public string? AdminNote { get; set; }
}
