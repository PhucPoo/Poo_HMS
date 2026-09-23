namespace Poo_HMS.Application.HealthRecords.DTOs;

public class UpdateHealthRecordRequestDto
{
    public DateTime? RecordDate { get; set; }
    public decimal? Weight { get; set; }
    public decimal? Height { get; set; }
    public decimal? BMI { get; set; }
    public decimal? SystolicBP { get; set; }
    public decimal? DiastolicBP { get; set; }
    public string? Notes { get; set; }
}
