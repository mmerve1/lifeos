# LifeOS

> **Your life. Your goals. Your next step.**  
> *One platform. Every part of your life.*

LifeOS is an intelligent, cross-platform personal life management system built with **React Native + Expo (Web / iOS / Android)**, an **ASP.NET Core (.NET 8) Clean Architecture Web API**, and **PostgreSQL 16**. It unifies tasks, calendar scheduling, habits & goals, progressive life spaces, and an approval-based AI Mentor into a single cohesive platform.

---

## ✨ Implemented Features

### 1. Authentication & Security (P0)
- **JWT Bearer + Refresh Token Flow:** Full registration, login, session restoration, automatic `401` token refresh retry, and secure logout.
- **Password Recovery Flow:** Forgot-password 6-digit verification code and reset-password workflow (invalidates active refresh tokens).
- **Strict User Isolation:** Every domain record is scoped by `UserId` extracted from authenticated JWT claims (`ClaimTypes.NameIdentifier`).

### 2. Onboarding v2 & Life Spaces Architecture (Model B)
- **6-Step Conversational Onboarding:** Separates **Life Stage** (student, job seeker, working, freelancer, entrepreneur, other), **Life Spaces** (multi-select with inline *"What can you do in this space?"* previews), **Primary Goal**, **Peak Time**, **Mentor Tone**, and **Opt-in Starter Plan/Task**.
- **Dedicated `Alanlarım` / Spaces Hub (`/(app)/spaces`) & Space Detail (`/(app)/spaces/[category]`):**
  - Covers 7 life spaces: *Career*, *Academic*, *Learning*, *Health & Fitness*, *Finance*, *Social Life*, and *Personal*.
  - Progressive disclosure (**Model B**): users enable/disable spaces and individual tools (persisted in PostgreSQL `EnabledToolsJson`) instead of being overwhelmed by unused forms.

### 3. Personalized Dashboard, Tasks, Calendar & Habits
- **Personalized Dashboard (`/(app)`):** Time-aware greeting, **Today's Flow**, live **Life Orbit (`LifeOrbit`)** ring, focus-filtered Space cards with live task counts, and an interactive **Assistant Banner** that creates real scheduled focus tasks.
- **Task Management (`/(app)/tasks`):** Full CRUD, priorities (`low`, `medium`, `high`), statuses (`active`, `completed`, `deferred`), categories, and today stats.
- **Calendar (`/(app)/calendar`):** Month, Week, and Day views synced with scheduled tasks and quick add/reschedule modals.
- **Habits & Goals (`/(app)/habits`):** Daily habit check-ins, consistency activity heatmap, streak tracking, and weekly/monthly goals with progress increments.

### 4. AI Mentor Module (`/(app)/mentor`)
- **Animated Assistant Avatar (`MentorAvatar`):** Floating pastel indigo orb with natural blinking eyes and thinking-state halo pulse.
- **Selective Context & Privacy Controls (`ai_user_preferences`):** User toggles exactly which modules (*Tasks*, *Calendar*, *Habits*, *Career*, *Finance*, *Health*) the AI Mentor can read.
- **Approval-Based Actions (Model A):** Actionable intents (e.g., creating a task) render an interactive approval card; writes happen via `ITaskService` only after explicit user approval.
- **Persistent Conversations & Memories:** Multi-conversation history (`ai_conversations`, `ai_messages`) and user-managed persistent rules/preferences (`ai_memories`).

### 5. Profile Center (`/(app)/profile`)
- Inline account full-name update (`PUT /api/profile/account`), live cross-module stats, inline life profile editor, AI data permission switches, Dark/Light theme toggle, and TR/EN language switcher.

### 6. Quick Capture Backend *(In Progress — API & DB Complete)*
- **Unified Capture Service (`POST /api/quick-capture`):** Single entry point routing `"task"`, `"event"`, `"note"`, and `"idea"` into `tasks`, `calendar_events`, and `notes` (`NoteKind = Note | Idea`) tables.
- **Dedicated Endpoints:** `/api/notes` and `/api/calendar-events` with full CRUD and `UserId` isolation.

---

## 🔐 Backend JWT Authentication Flow

1. **Register / Login (`POST /api/auth/register`, `POST /api/auth/login`)**
   - `AuthService` validates credentials via ASP.NET Core Identity (`UserManager<ApplicationUser>`).
   - `JwtTokenService` signs a **60-minute** HMAC-SHA256 Access Token containing `sub`, `email`, `name`, `jti`, and `NameIdentifier` claims, and generates a 64-byte Base64 **7-day** Refresh Token stored on `AspNetUsers` (`RefreshToken`, `RefreshTokenExpiryTime`).
2. **Authorized Requests**
   - `src/api/client.ts` attaches `Authorization: Bearer <accessToken>` from `AsyncStorage` (`@lifeos_access_token`).
   - ASP.NET Core `JwtBearer` validates Issuer (`LifeOS.API`), Audience (`LifeOS.Clients`), signing key, and lifetime (`ClockSkew = 30s`).
3. **Automatic Refresh (`POST /api/auth/refresh`)**
   - On HTTP `401`, `src/api/client.ts` automatically calls `/api/auth/refresh` once with the expired access token + refresh token.
   - `AuthService.RefreshTokenAsync` verifies the expired JWT signature (`ValidateLifetime = false`), checks that the stored refresh token matches and hasn't expired, rotates both tokens, and retries the failed request. If refresh fails, tokens are cleared and the user is redirected to `/(auth)/login`.

---

## 🗄️ PostgreSQL Database Schema

Managed via EF Core (`LifeOSDbContext`) inside Docker (`postgres:16-alpine` on port `5433`, database `lifeos_db`):

| Table | Purpose | Key Relationships / Columns |
|---|---|---|
| `AspNetUsers` (+ Identity tables) | Users & refresh token state | `FullName`, `RefreshToken`, `RefreshTokenExpiryTime`, `CreatedAt`, `UpdatedAt` |
| `tasks` | Core tasks across all spaces | `UserId` (FK), `Title`, `Priority`, `Status`, `Category`, `DueDate`, `DueTime` |
| `habits` | Tracked daily/weekly habits | `UserId` (FK), `Title`, `Category`, `TargetPerWeek` |
| `habit_logs` | Daily completion check-ins | `HabitId` (FK), unique index `(HabitId, CompletedDate)` |
| `goals` | Weekly / monthly quantitative goals | `UserId` (FK), `Title`, `Category`, `Period`, `CurrentCount`, `TargetCount`, `Deadline` |
| `user_life_profiles` | Onboarding, focus spaces & Model B tools | Unique `UserId` (FK), `LifeStage`, `FocusAreas`, `PrimaryGoal`, `PeakTime`, `MentorStyle`, `EnabledToolsJson`, `OnboardingCompleted` |
| `ai_conversations` | AI Mentor chat threads | `UserId` (FK), `Title` |
| `ai_messages` | Messages & Model A action cards | `ConversationId` (FK), `Role`, `Content`, `ProposedActionJson`, `ActionStatus` |
| `ai_memories` | User-curated persistent AI facts/rules | `UserId` (FK), `Content`, `Category` |
| `ai_user_preferences` | Per-module AI read permissions | Unique `UserId` (FK), `AllowCalendar`, `AllowTasks`, `AllowHabits`, `AllowCareer`, `AllowFinance`, `AllowHealth` |
| `calendar_events` | Dedicated calendar events | `UserId` (FK), `StartDate`, `StartTime`, `EndTime`, `IsAllDay`, `Location`, `Category` |
| `notes` | Quick-captured notes & ideas | `UserId` (FK), `Kind` (`Note` \| `Idea`), `Title`, `Content`, `Category`, `IsArchived` |

---

## 🎨 Design System (Pastel Indigo — Dark & Light)

| Token | Dark Hex | Light Hex | Usage |
|---|---|---|---|
| **Background** | `#0E1029` | `#F5F6FF` | Application canvas with ambient aurora backdrop |
| **Sidebar** | `#14173A` | `#FFFFFF` | Responsive desktop navigation sidebar |
| **Surface** | `#181B42` | `#FFFFFF` | Cards & panels |
| **Surface Elevated** | `#21255A` | `#EEF0FF` | Modals, chips, elevated rows |
| **Primary** | `#8FA2FF` | `#4E62E8` | Primary CTAs & active navigation |
| **Secondary Violet** | `#C9A6FF` | `#7C5CE6` | Accents & learning highlights |
| **Success** | `#7BE3A1` | — | Completions, streaks, approved actions |
| **Warning** | `#FFB454` | — | Career accent, medium priority |
| **Danger** | `#FF8FA3` | — | Errors, critical priority, health accent |

---

## 🛠️ Technology Stack

### Frontend (Web & Mobile)
- **Framework:** React Native (`0.88.1`) + Expo (`~58.0.25`) + Expo Router (`~58.0.31`)
- **Language:** TypeScript (`~6.0.3`)
- **State & Validation:** Zustand (`^5.1.0`), Zod (`^4.6.7`), AsyncStorage
- **UI & Graphics:** `lucide-react-native`, `react-native-svg`, custom `Animated` micro-interactions

### Backend & Database
- **API Framework:** ASP.NET Core `.NET 8.0` Web API (Clean Architecture: `Domain`, `Application`, `Infrastructure`, `API`, `Tests`)
- **ORM & Database:** Entity Framework Core 8 + Npgsql + PostgreSQL 16 (`Docker Compose`)
- **Auth & Docs:** ASP.NET Core Identity + JWT Bearer + Swagger/OpenAPI (`Swashbuckle`)
- **Testing:** xUnit (`dotnet test`)

---

## 🚀 Getting Started

### 1. Start PostgreSQL & Backend API

```powershell
# Start PostgreSQL container (port 5433)
docker compose -f backend/docker-compose.yml up -d

# Apply migrations
cd backend
dotnet ef database update --project LifeOS.Infrastructure --startup-project LifeOS.API

# Run backend unit tests
dotnet test

# Run API (http://localhost:5012, Swagger at /swagger)
dotnet run --project LifeOS.API --launch-profile http
```

### 2. Start Frontend (Web / Mobile)

```powershell
# Install packages
npm install

# Start Expo Web or Mobile
npx expo start --web
```

### Verification Commands

- `npx tsc --noEmit` — Frontend TypeScript check
- `cd backend; dotnet test` — Backend unit test suite (`16/16` passing)

---

## 🗺️ Roadmap

- [x] **P0 Core Infrastructure:** Clean Architecture .NET 8 API, PostgreSQL Docker, JWT Auth + Refresh, Tasks CRUD, Responsive Web & Mobile UI
- [x] **Calendar, Habits & Goals:** Month/Week/Day views, activity heatmap, streaks & quantitative goals
- [x] **AI Mentor & Onboarding v2:** Selective context, Model A approval actions, memories, permissions, animated avatar
- [x] **Life Spaces Architecture (Model B) & Profile:** `Alanlarım`, Space Detail, progressive tool toggles, Profile hub
- [ ] **Phase 1 Growth — Quick Capture & Daily Flow:**
  - [x] Backend entities (`calendar_events`, `notes`), `QuickCaptureService`, `/api/quick-capture`, `/api/notes`, `/api/calendar-events`, unit tests
  - [ ] Global Web Quick Capture (`Ctrl + K` + modal) & Mobile bottom sheet (`+`)
  - [ ] Notes & Ideas hub + unified Calendar Events view
- [ ] **Phase 2 Growth — Career Vertical (Application Tracker):** Kanban/list job tracker integrated with Calendar & Tasks
- [ ] **Phase 3 Growth — Real LLM Provider:** Connect Gemini / OpenAI behind `IAIProvider`
- [ ] **Phase 4 Growth — Expand Remaining Life Spaces:** Academic, Learning, Finance, Health, Social

---

## 📄 License
This project is licensed under the MIT License.
