using System.Text.Json;
using LifeOS.Application.Profile.DTOs;
using LifeOS.Application.Profile.Interfaces;
using LifeOS.Domain.Entities;
using LifeOS.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace LifeOS.Infrastructure.Profile;

public class LifeProfileService : ILifeProfileService
{
    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    private readonly LifeOSDbContext _db;

    public LifeProfileService(LifeOSDbContext db)
    {
        _db = db;
    }

    public async Task<LifeProfileDto?> GetAsync(Guid userId, CancellationToken ct = default)
    {
        var entity = await _db.UserLifeProfiles
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.UserId == userId, ct);

        return entity is null ? null : ToDto(entity);
    }

    public async Task<LifeProfileDto> SaveOnboardingAsync(
        Guid userId,
        SaveOnboardingRequest request,
        CancellationToken ct = default)
    {
        var areasCsv = NormalizeAreas(request.FocusAreas);

        var entity = await _db.UserLifeProfiles
            .FirstOrDefaultAsync(p => p.UserId == userId, ct);

        if (entity is null)
        {
            entity = new UserLifeProfile
            {
                UserId = userId,
                LifeStage = request.LifeStage.Trim(),
                FocusAreas = areasCsv,
                PrimaryGoal = (request.PrimaryGoal ?? string.Empty).Trim(),
                PeakTime = string.IsNullOrWhiteSpace(request.PeakTime) ? "morning" : request.PeakTime.Trim().ToLowerInvariant(),
                MentorStyle = string.IsNullOrWhiteSpace(request.MentorStyle) ? "supportive" : request.MentorStyle.Trim().ToLowerInvariant(),
                EnabledToolsJson = "{}",
                OnboardingCompleted = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
            };
            _db.UserLifeProfiles.Add(entity);
        }
        else
        {
            entity.LifeStage = request.LifeStage.Trim();
            entity.FocusAreas = areasCsv;
            entity.PrimaryGoal = (request.PrimaryGoal ?? string.Empty).Trim();
            entity.PeakTime = string.IsNullOrWhiteSpace(request.PeakTime) ? "morning" : request.PeakTime.Trim().ToLowerInvariant();
            entity.MentorStyle = string.IsNullOrWhiteSpace(request.MentorStyle) ? "supportive" : request.MentorStyle.Trim().ToLowerInvariant();
            entity.OnboardingCompleted = true;
            entity.UpdatedAt = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync(ct);
        return ToDto(entity);
    }

    public async Task<LifeProfileDto> UpdateSpacesAsync(
        Guid userId,
        UpdateSpacesRequest request,
        CancellationToken ct = default)
    {
        var areasCsv = NormalizeAreas(request.FocusAreas);
        var entity = await _db.UserLifeProfiles
            .FirstOrDefaultAsync(p => p.UserId == userId, ct);

        var toolsJson = request.EnabledTools is not null
            ? JsonSerializer.Serialize(request.EnabledTools, JsonOpts)
            : null;

        if (entity is null)
        {
            entity = new UserLifeProfile
            {
                UserId = userId,
                LifeStage = "other",
                FocusAreas = areasCsv,
                PrimaryGoal = string.Empty,
                PeakTime = "morning",
                MentorStyle = "supportive",
                EnabledToolsJson = toolsJson ?? "{}",
                OnboardingCompleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
            };
            _db.UserLifeProfiles.Add(entity);
        }
        else
        {
            entity.FocusAreas = areasCsv;
            if (toolsJson is not null)
                entity.EnabledToolsJson = toolsJson;
            entity.UpdatedAt = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync(ct);
        return ToDto(entity);
    }

    private static string NormalizeAreas(IReadOnlyList<string> areas)
    {
        var normalized = areas
            .Where(a => !string.IsNullOrWhiteSpace(a))
            .Select(a => a.Trim().ToLowerInvariant())
            .Distinct()
            .ToList();
        return string.Join(",", normalized);
    }

    private static IReadOnlyDictionary<string, List<string>> ParseTools(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return new Dictionary<string, List<string>>();
        try
        {
            return JsonSerializer.Deserialize<Dictionary<string, List<string>>>(json, JsonOpts)
                ?? new Dictionary<string, List<string>>();
        }
        catch
        {
            return new Dictionary<string, List<string>>();
        }
    }

    private static LifeProfileDto ToDto(UserLifeProfile p) => new(
        Id: p.Id,
        LifeStage: p.LifeStage,
        FocusAreas: string.IsNullOrWhiteSpace(p.FocusAreas)
            ? Array.Empty<string>()
            : p.FocusAreas.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries),
        PrimaryGoal: p.PrimaryGoal,
        PeakTime: p.PeakTime,
        MentorStyle: p.MentorStyle,
        EnabledTools: ParseTools(p.EnabledToolsJson),
        OnboardingCompleted: p.OnboardingCompleted,
        UpdatedAt: p.UpdatedAt
    );
}
