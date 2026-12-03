using LifeOS.Domain.Common;

namespace LifeOS.Domain.Entities;

public class CalendarEvent : BaseEntity
{
    public Guid UserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateOnly StartDate { get; set; }
    public string? StartTime { get; set; } // "HH:mm"
    public string? EndTime { get; set; }   // "HH:mm"
    public bool IsAllDay { get; set; }
    public string? Location { get; set; }
    public string? Category { get; set; }  // Optional life space key e.g. "career", "academic"
}
