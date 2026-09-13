using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Disease : BaseEntity
{
    public int DiseaseID { get; set; }
    public string DiseaseName { get; set; } = null!;
    public string? Description { get; set; }

    // Navigation
    public ICollection<UserDisease> UserDiseases { get; set; } = new List<UserDisease>();
}
