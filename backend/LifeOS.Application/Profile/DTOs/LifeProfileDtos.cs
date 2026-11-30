using System.ComponentModel.DataAnnotations;

namespace LifeOS.Application.Profile.DTOs;

public record LifeProfileDto(
    Guid Id,
    string LifeStage,
    IReadOnlyList<string> FocusAreas,
    string PrimaryGoal,
    string PeakTime,
    string MentorStyle,
    IReadOnlyDictionary<string, List<string>> EnabledTools,
    bool OnboardingCompleted,
    DateTime UpdatedAt
);

public record SaveOnboardingRequest(
    [Required, MinLength(1), MaxLength(120)] string LifeStage,
    [Required] IReadOnlyList<string> FocusAreas,
    [MaxLength(500)] string PrimaryGoal = "",
    [MaxLength(40)] string PeakTime = "morning",
    [MaxLength(40)] string MentorStyle = "supportive"
);

public record UpdateSpacesRequest(
    [Required] IReadOnlyList<string> FocusAreas,
    Dictionary<string, List<string>>? EnabledTools = null
);
