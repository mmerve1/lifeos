using LifeOS.Application.QuickCapture.DTOs;
using LifeOS.Infrastructure.Persistence;
using LifeOS.Infrastructure.QuickCapture;
using LifeOS.Infrastructure.Tasks;
using Microsoft.EntityFrameworkCore;

namespace LifeOS.Tests;

public class QuickCaptureServiceTests
{
    private static LifeOSDbContext CreateInMemoryDb()
    {
        var opts = new DbContextOptionsBuilder<LifeOSDbContext>()
            .UseInMemoryDatabase($"lifeos_qc_{Guid.NewGuid()}")
            .Options;
        return new LifeOSDbContext(opts);
    }

    [Fact]
    public async Task CaptureAsync_SupportsAllFourTypes_AndPersistsToCorrectTables()
    {
        await using var db = CreateInMemoryDb();
        var taskService = new TaskService(db);
        var service = new QuickCaptureService(db, taskService);
        var userId = Guid.NewGuid();

        var taskRes = await service.CaptureAsync(userId, new QuickCaptureRequest(
            Type: "task",
            Title: "CV güncelle",
            Category: "career",
            Priority: "high",
            DueDate: "2026-12-05",
            DueTime: "14:00"
        ));

        var eventRes = await service.CaptureAsync(userId, new QuickCaptureRequest(
            Type: "event",
            Title: "İK Görüşmesi",
            Category: "career",
            StartDate: "2026-12-06",
            StartTime: "10:30",
            EndTime: "11:15",
            Location: "Google Meet"
        ));

        var noteRes = await service.CaptureAsync(userId, new QuickCaptureRequest(
            Type: "note",
            Title: "Mülakat Notları",
            Content: "Clean Architecture ve EF Core konularını tekrar et.",
            Category: "career"
        ));

        var ideaRes = await service.CaptureAsync(userId, new QuickCaptureRequest(
            Type: "idea",
            Title: "Haftalık AI özet raporu",
            Content: "Pazar akşamları haftanın özetini çıkaran kart."
        ));

        Assert.Equal("task", taskRes.Type);
        Assert.Equal("event", eventRes.Type);
        Assert.Equal("note", noteRes.Type);
        Assert.Equal("idea", ideaRes.Type);

        var tasks = await taskService.GetAllAsync(userId);
        Assert.Single(tasks);
        Assert.Equal("CV güncelle", tasks[0].Title);

        var events = await service.GetEventsAsync(userId);
        Assert.Single(events);
        Assert.Equal("Google Meet", events[0].Location);

        var onlyNotes = await service.GetNotesAsync(userId, kind: "note");
        var onlyIdeas = await service.GetNotesAsync(userId, kind: "idea");
        Assert.Single(onlyNotes);
        Assert.Single(onlyIdeas);
        Assert.Equal("note", onlyNotes[0].Kind);
        Assert.Equal("idea", onlyIdeas[0].Kind);
    }

    [Fact]
    public async Task UserIsolation_PreventsOtherUserFromViewingOrModifyingNotesAndEvents()
    {
        await using var db = CreateInMemoryDb();
        var service = new QuickCaptureService(db, new TaskService(db));
        var userA = Guid.NewGuid();
        var userB = Guid.NewGuid();

        var noteA = await service.CaptureAsync(userA, new QuickCaptureRequest("note", "Gizli Not A"));
        var eventA = await service.CaptureAsync(userA, new QuickCaptureRequest("event", "Toplantı A", StartDate: "2026-12-10"));

        Assert.Empty(await service.GetNotesAsync(userB));
        Assert.Empty(await service.GetEventsAsync(userB));

        await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            service.UpdateNoteAsync(userB, noteA.Id, new UpdateNoteRequest("Hack")));
        await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            service.DeleteNoteAsync(userB, noteA.Id));
        await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            service.DeleteEventAsync(userB, eventA.Id));
    }

    [Fact]
    public async Task Validation_RejectsInvalidTypeAndInvalidDate()
    {
        await using var db = CreateInMemoryDb();
        var service = new QuickCaptureService(db, new TaskService(db));
        var userId = Guid.NewGuid();

        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.CaptureAsync(userId, new QuickCaptureRequest("unknown", "Test")));

        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.CaptureAsync(userId, new QuickCaptureRequest("event", "Test Event", StartDate: "03-12-2026")));
    }
}
