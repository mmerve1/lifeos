using LifeOS.Application.QuickCapture.DTOs;

namespace LifeOS.Application.QuickCapture.Interfaces;

public interface IQuickCaptureService
{
    Task<QuickCaptureResultDto> CaptureAsync(Guid userId, QuickCaptureRequest request, CancellationToken ct = default);

    Task<IReadOnlyList<NoteDto>> GetNotesAsync(Guid userId, string? kind = null, bool includeArchived = false, CancellationToken ct = default);
    Task<NoteDto> UpdateNoteAsync(Guid userId, Guid noteId, UpdateNoteRequest request, CancellationToken ct = default);
    Task DeleteNoteAsync(Guid userId, Guid noteId, CancellationToken ct = default);

    Task<IReadOnlyList<CalendarEventDto>> GetEventsAsync(Guid userId, string? fromDate = null, string? toDate = null, CancellationToken ct = default);
    Task<CalendarEventDto> UpdateEventAsync(Guid userId, Guid eventId, UpdateCalendarEventRequest request, CancellationToken ct = default);
    Task DeleteEventAsync(Guid userId, Guid eventId, CancellationToken ct = default);
}
