using System.ComponentModel.DataAnnotations;

namespace LifeOS.Application.QuickCapture.DTOs;

public record QuickCaptureRequest(
    [Required] string Type,                                // "task" | "event" | "note" | "idea"
    [Required, MinLength(1), MaxLength(200)] string Title,
    [MaxLength(4000)] string? Content = null,              // Description for task/event, body for note/idea
    [MaxLength(30)] string? Category = null,               // Optional life space key
    [MaxLength(20)] string? Priority = null,               // Task only: "low" | "medium" | "high"
    string? DueDate = null,                                // Task only: "yyyy-MM-dd"
    [MaxLength(10)] string? DueTime = null,                // Task only: "HH:mm"
    string? StartDate = null,                              // Event only: "yyyy-MM-dd"
    [MaxLength(10)] string? StartTime = null,              // Event only: "HH:mm"
    [MaxLength(10)] string? EndTime = null,                // Event only: "HH:mm"
    bool IsAllDay = false,                                 // Event only
    [MaxLength(200)] string? Location = null               // Event only
);

public record QuickCaptureResultDto(
    string Type,
    Guid Id,
    string Title,
    string? Category,
    DateTime CreatedAt
);

public record NoteDto(
    Guid Id,
    string Kind,        // "note" | "idea"
    string Title,
    string? Content,
    string? Category,
    bool IsArchived,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record UpdateNoteRequest(
    [Required, MinLength(1), MaxLength(200)] string Title,
    [MaxLength(4000)] string? Content = null,
    [MaxLength(30)] string? Category = null,
    bool? IsArchived = null
);

public record CalendarEventDto(
    Guid Id,
    string Title,
    string? Description,
    string StartDate,   // "yyyy-MM-dd"
    string? StartTime,
    string? EndTime,
    bool IsAllDay,
    string? Location,
    string? Category,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record UpdateCalendarEventRequest(
    [Required, MinLength(1), MaxLength(200)] string Title,
    [MaxLength(2000)] string? Description = null,
    [Required] string StartDate = "",
    [MaxLength(10)] string? StartTime = null,
    [MaxLength(10)] string? EndTime = null,
    bool IsAllDay = false,
    [MaxLength(200)] string? Location = null,
    [MaxLength(30)] string? Category = null
);
