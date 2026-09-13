using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Comment : AuditableEntity
{
    public int CommentID { get; set; }
    public int PostID { get; set; }
    public int UserID { get; set; }
    public int? ParentCommentID { get; set; }
    public string Content { get; set; } = null!;
    public string Status { get; set; } = "Visible";

    // Navigation
    public Post Post { get; set; } = null!;
    public User User { get; set; } = null!;
    public Comment? ParentComment { get; set; }
    public ICollection<Comment> ChildComments { get; set; } = new List<Comment>();
}
