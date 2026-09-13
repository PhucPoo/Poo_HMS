using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class UserDisease : BaseEntity
{
    public int UserDiseaseID { get; set; }
    public int UserID { get; set; }
    public int DiseaseID { get; set; }
    public DateOnly? DiagnosedDate { get; set; }
    public string? Notes { get; set; }

    // Navigation
    public User User { get; set; } = null!;
    public Disease Disease { get; set; } = null!;
}
