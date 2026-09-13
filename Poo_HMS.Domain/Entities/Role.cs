using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Role : BaseEntity
{
    public int RoleID { get; set; }
    public string RoleName { get; set; } = null!;
    public string? Description { get; set; }

    // Navigation
    public ICollection<User> Users { get; set; } = new List<User>();
}
