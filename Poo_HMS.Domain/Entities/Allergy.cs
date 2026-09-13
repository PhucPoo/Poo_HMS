using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Allergy : BaseEntity
{
    public int AllergyID { get; set; }
    public string Name { get; set; } = null!;
    public string? Description { get; set; }

    // Navigation
    public ICollection<UserAllergy> UserAllergies { get; set; } = new List<UserAllergy>();
}
