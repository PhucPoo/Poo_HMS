using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Post : AuditableEntity
{
    public int PostID { get; set; }
    public int UserID { get; set; }
    public string? Title { get; set; }
    public string Content { get; set; } = null!;
    public string Type { get; set; } = "Discussion";
    public string? Image { get; set; }
    public string Status { get; set; } = "Published";

    // Navigation
    public User User { get; set; } = null!;
    public ICollection<Comment> Comments { get; set; } = new List<Comment>();
    public ICollection<Like> Likes { get; set; } = new List<Like>();
}
