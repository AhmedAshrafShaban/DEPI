# 05 — Implementation (Source Code & Execution)

```
05-Implementation/
├── Backend/    ASP.NET Core 8 solution (Core / Data / Services / Api + xUnit tests)
├── Frontend/   Static SPA (HTML, CSS, JS - no build step)
├── Database/   EduHubDb_CompleteSchema.sql (generated from EF Core migrations)
├── run-backend.bat|.sh, run-frontend.bat|.sh
└── .vscode/tasks.json  (Terminal > Run Task > "Run EduHub (Backend + Frontend)")
```

## Quick start
1. Open the `05-Implementation` folder in Visual Studio Code.
2. **Terminal 1 - Backend:** `cd Backend/src/EduHub.Api` then `dotnet run --launch-profile http` (http://localhost:5145, Swagger at `/swagger`).
   On first run (Development) it creates `EduHubDb` on LocalDB, applies migrations and seeds roles, categories, courses, tracks and demo users.
3. **Terminal 2 - Frontend:** `cd Frontend` then `python -m http.server 3000`, and open http://localhost:3000.

macOS/Linux: run SQL Server with `docker compose up -d` in `Backend/`, then set `ConnectionStrings:DefaultConnection` in `appsettings.Development.json`.
Prefer running the schema manually? Execute `Database/EduHubDb_CompleteSchema.sql` in SSMS / Azure Data Studio.

## Configuration
- **AI tutor:** works offline out of the box. For Gemini answers, add a free key: `dotnet user-secrets set "Ai:ApiKey" "<key>"`.
- **Payments:** Stripe `DemoMode` is on in Development (no card needed).
- **Front end -> API address:** `Frontend/js/config.js` (default `http://localhost:5145`).

## Tests
`cd Backend && dotnet test`

## Demo accounts
`admin@eduhub.local / Admin@12345` · `instructor@eduhub.local / Instructor@12345` · `student@eduhub.local / Student@12345`
