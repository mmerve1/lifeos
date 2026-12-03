using System.Globalization;
using LifeOS.Application.QuickCapture.DTOs;
using LifeOS.Application.QuickCapture.Interfaces;
using LifeOS.Application.Tasks.DTOs;
using LifeOS.Application.Tasks.Interfaces;
using LifeOS.Domain.Entities;
using LifeOS.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace LifeOS.Infrastructure.QuickCapture;

public class QuickCaptureService : IQuickCaptureService
{
    private readonly LifeOSDbContext _db;
    private readonly ITaskService _taskService;

    public QuickCaptureService(LifeOSDbContext db, ITaskService taskService)
    {
        _db = db;
        _taskService = taskService;
    }

    public async Task<QuickCaptureResultDto> CaptureAsync(
        Guid userId,
        QuickCaptureRequest request,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            throw new ArgumentException("Title is required.");

        var normalizedType = (request.Type ?? string.Empty).Trim().ToLowerInvariant();
        var title = request.Title.Trim();
        var category = string.IsNullOrWhiteSpace(request.Category)
            ? null
            : request.Category.Trim().ToLowerInvariant();

        switch (normalizedType)
        {
            case "task":
            {
                var task = await _taskService.CreateAsync(
                    userId,
                    new CreateTaskRequest(
                        Title: title,
                        Description: request.Content?.Trim(),
                        Priority: string.IsNullOrWhiteSpace(request.Priority) ? "medium" : request.Priority.Trim().ToLowerInvariant(),
                        Category: category ?? "personal",
                        DueDate: request.DueDate,
                        DueTime: request.DueTime
                    ),
                    ct);

                return new QuickCaptureResultDto("task", task.Id, task.Title, task.Category, task.CreatedAt);
            }

            case "event":
            {
                var startDate = ParseDateOrDefault(request.StartDate, DateOnly.FromDateTime(DateTime.UtcNow));
                var entity = new CalendarEvent
                {
                    UserId = userId,
                    Title = title,
                    Description = request.Content?.Trim(),
                    StartDate = startDate,
                    StartTime = request.IsAllDay ? null : TrimOrNull(request.StartTime),
                    EndTime = request.IsAllDay ? null : TrimOrNull(request.EndTime),
                    IsAllDay = request.IsAllDay,
                    Location = TrimOrNull(request.Location),
                    Category = category,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow,
                };
                _db.CalendarEvents.Add(entity);
                await _db.SaveChangesAsync(ct);

                return new QuickCaptureResultDto("event", entity.Id, entity.Title, entity.Category, entity.CreatedAt);
            }

            case "note":
            case "idea":
            {
                var kind = normalizedType == "idea" ? NoteKind.Idea : NoteKind.Note;
                var entity = new Note
                {
                    UserId = userId,
                    Kind = kind,
                    Title = title,
                    Content = TrimOrNull(request.Content),
                    Category = category,
                    IsArchived = false,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow,
                };
                _db.Notes.Add(entity);
                await _db.SaveChangesAsync(ct);

                return new QuickCaptureResultDto(normalizedType, entity.Id, entity.Title, entity.Category, entity.CreatedAt);
            }

            default:
                throw new ArgumentException($"Unsupported quick capture type '{request.Type}'. Expected: task, event, note, or idea.");
        }
    }

    public async Task<IReadOnlyList<NoteDto>> GetNotesAsync(
        Guid userId,
        string? kind = null,
        bool includeArchived = false,
        CancellationToken ct = default)
    {
        var query = _db.Notes.AsNoTracking().Where(n => n.UserId == userId);

        if (!includeArchived)
            query = query.Where(n => !n.IsArchived);

        if (!string.IsNullOrWhiteSpace(kind))
        {
            var normalized = kind.Trim().ToLowerInvariant();
            if (normalized == "note")
                query = query.Where(n => n.Kind == NoteKind.Note);
            else if (normalized == "idea")
                query = query.Where(n => n.Kind == NoteKind.Idea);
        }

        var items = await query.OrderByDescending(n => n.UpdatedAt).ToListAsync(ct);
        return items.Select(ToNoteDto).ToList();
    }

    public async Task<NoteDto> UpdateNoteAsync(
        Guid userId,
        Guid noteId,
        UpdateNoteRequest request,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            throw new ArgumentException("Title is required.");

        var entity = await _db.Notes
            .FirstOrDefaultAsync(n => n.Id == noteId && n.UserId == userId, ct)
            ?? throw new KeyNotFoundException("Note not found.");

        entity.Title = request.Title.Trim();
        entity.Content = TrimOrNull(request.Content);
        entity.Category = string.IsNullOrWhiteSpace(request.Category) ? null : request.Category.Trim().ToLowerInvariant();
        if (request.IsArchived.HasValue)
            entity.IsArchived = request.IsArchived.Value;
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return ToNoteDto(entity);
    }

    public async Task DeleteNoteAsync(Guid userId, Guid noteId, CancellationToken ct = default)
    {
        var entity = await _db.Notes
            .FirstOrDefaultAsync(n => n.Id == noteId && n.UserId == userId, ct)
            ?? throw new KeyNotFoundException("Note not found.");

        _db.Notes.Remove(entity);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyList<CalendarEventDto>> GetEventsAsync(
        Guid userId,
        string? fromDate = null,
        string? toDate = null,
        CancellationToken ct = default)
    {
        var query = _db.CalendarEvents.AsNoTracking().Where(e => e.UserId == userId);

        if (!string.IsNullOrWhiteSpace(fromDate))
        {
            var from = ParseDateStrict(fromDate);
            query = query.Where(e => e.StartDate >= from);
        }

        if (!string.IsNullOrWhiteSpace(toDate))
        {
            var to = ParseDateStrict(toDate);
            query = query.Where(e => e.StartDate <= to);
        }

        var items = await query
            .OrderBy(e => e.StartDate)
            .ThenBy(e => e.StartTime)
            .ToListAsync(ct);

        return items.Select(ToEventDto).ToList();
    }

    public async Task<CalendarEventDto> UpdateEventAsync(
        Guid userId,
        Guid eventId,
        UpdateCalendarEventRequest request,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            throw new ArgumentException("Title is required.");

        var entity = await _db.CalendarEvents
            .FirstOrDefaultAsync(e => e.Id == eventId && e.UserId == userId, ct)
            ?? throw new KeyNotFoundException("Calendar event not found.");

        entity.Title = request.Title.Trim();
        entity.Description = TrimOrNull(request.Description);
        entity.StartDate = ParseDateStrict(request.StartDate);
        entity.IsAllDay = request.IsAllDay;
        entity.StartTime = request.IsAllDay ? null : TrimOrNull(request.StartTime);
        entity.EndTime = request.IsAllDay ? null : TrimOrNull(request.EndTime);
        entity.Location = TrimOrNull(request.Location);
        entity.Category = string.IsNullOrWhiteSpace(request.Category) ? null : request.Category.Trim().ToLowerInvariant();
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return ToEventDto(entity);
    }

    public async Task DeleteEventAsync(Guid userId, Guid eventId, CancellationToken ct = default)
    {
        var entity = await _db.CalendarEvents
            .FirstOrDefaultAsync(e => e.Id == eventId && e.UserId == userId, ct)
            ?? throw new KeyNotFoundException("Calendar event not found.");

        _db.CalendarEvents.Remove(entity);
        await _db.SaveChangesAsync(ct);
    }

    private static DateOnly ParseDateOrDefault(string? raw, DateOnly fallback)
    {
        if (string.IsNullOrWhiteSpace(raw)) return fallback;
        return ParseDateStrict(raw);
    }

    private static DateOnly ParseDateStrict(string raw)
    {
        if (DateOnly.TryParseExact(raw.Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var parsed))
            return parsed;
        throw new ArgumentException($"Invalid date format '{raw}'. Expected yyyy-MM-dd.");
    }

    private static string? TrimOrNull(string? val) =>
        string.IsNullOrWhiteSpace(val) ? null : val.Trim();

    private static NoteDto ToNoteDto(Note n) => new(
        Id: n.Id,
        Kind: n.Kind == NoteKind.Idea ? "idea" : "note",
        Title: n.Title,
        Content: n.Content,
        Category: n.Category,
        IsArchived: n.IsArchived,
        CreatedAt: n.CreatedAt,
        UpdatedAt: n.UpdatedAt
    );

    private static CalendarEventDto ToEventDto(CalendarEvent e) => new(
        Id: e.Id,
        Title: e.Title,
        Description: e.Description,
        StartDate: e.StartDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
        StartTime: e.StartTime,
        EndTime: e.EndTime,
        IsAllDay: e.IsAllDay,
        Location: e.Location,
        Category: e.Category,
        CreatedAt: e.CreatedAt,
        UpdatedAt: e.UpdatedAt
    );
}
