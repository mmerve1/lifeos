using System.Security.Claims;
using LifeOS.Application.Common.Models;
using LifeOS.Application.QuickCapture.DTOs;
using LifeOS.Application.QuickCapture.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LifeOS.API.Controllers;

[Authorize]
[ApiController]
[Route("api/quick-capture")]
public class QuickCaptureController : ControllerBase
{
    private readonly IQuickCaptureService _service;

    public QuickCaptureController(IQuickCaptureService service)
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

    [HttpPost]
    public async Task<IActionResult> Capture([FromBody] QuickCaptureRequest request, CancellationToken ct)
    {
        var result = await _service.CaptureAsync(GetUserId(), request, ct);
        return StatusCode(201, ApiResponse<QuickCaptureResultDto>.Ok(result, "Captured successfully."));
    }
}
