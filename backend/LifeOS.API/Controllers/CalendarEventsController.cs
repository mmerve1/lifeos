using System.Security.Claims;
using LifeOS.Application.Common.Models;
using LifeOS.Application.QuickCapture.DTOs;
using LifeOS.Application.QuickCapture.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LifeOS.API.Controllers;

[Authorize]
[ApiController]
[Route("api/calendar-events")]
public class CalendarEventsController : ControllerBase
{
    private readonly IQuickCaptureService _service;

    public CalendarEventsController(IQuickCaptureService service)
    {
        _service = service;
    }

    private Guid GetUserId()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId))
            throw new UnauthorizedAccessException("Invalid user claim.");
        return userId;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? fromDate = null, [FromQuery] string? toDate = null, CancellationToken ct = default)
    {
        var events = await _service.GetEventsAsync(GetUserId(), fromDate, toDate, ct);
        return Ok(ApiResponse<IReadOnlyList<CalendarEventDto>>.Ok(events));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateCalendarEventRequest request, CancellationToken ct)
    {
        var updated = await _service.UpdateEventAsync(GetUserId(), id, request, ct);
        return Ok(ApiResponse<CalendarEventDto>.Ok(updated, "Calendar event updated."));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await _service.DeleteEventAsync(GetUserId(), id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "Calendar event deleted."));
    }
}
