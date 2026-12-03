using System.Security.Claims;
using LifeOS.Application.Common.Models;
using LifeOS.Application.QuickCapture.DTOs;
using LifeOS.Application.QuickCapture.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LifeOS.API.Controllers;

[Authorize]
[ApiController]
[Route("api/notes")]
public class NotesController : ControllerBase
{
    private readonly IQuickCaptureService _service;

    public NotesController(IQuickCaptureService service)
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
    public async Task<IActionResult> GetAll([FromQuery] string? kind = null, [FromQuery] bool includeArchived = false, CancellationToken ct = default)
    {
        var notes = await _service.GetNotesAsync(GetUserId(), kind, includeArchived, ct);
        return Ok(ApiResponse<IReadOnlyList<NoteDto>>.Ok(notes));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateNoteRequest request, CancellationToken ct)
    {
        var updated = await _service.UpdateNoteAsync(GetUserId(), id, request, ct);
        return Ok(ApiResponse<NoteDto>.Ok(updated, "Note updated."));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await _service.DeleteNoteAsync(GetUserId(), id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "Note deleted."));
    }
}
