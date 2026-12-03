using LifeOS.Domain.Common;

namespace LifeOS.Domain.Entities;

public enum NoteKind
{
    Note = 0,
    Idea = 1
}

public class Note : BaseEntity
{
    public Guid UserId { get; set; }
    public NoteKind Kind { get; set; } = NoteKind.Note;
    public string Title { get; set; } = string.Empty;
    public string? Content { get; set; }
    public string? Category { get; set; } // Optional life space key
    public bool IsArchived { get; set; }
}
