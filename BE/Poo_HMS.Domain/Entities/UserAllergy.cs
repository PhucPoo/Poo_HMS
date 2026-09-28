using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class UserAllergy : BaseEntity
{
    public int UserAllergyID { get; set; }
    public int UserID { get; set; }
    public int AllergyID { get; set; }
    public string? Severity { get; set; }
    public string? Notes { get; set; }

    // Navigation
    public User User { get; set; } = null!;
    public Allergy Allergy { get; set; } = null!;
}
