<div align="center">

<img src="assets/banner.svg" alt="EduHub - Online Learning Platform" width="100%"/>

<br/>

![.NET](https://img.shields.io/badge/ASP.NET%20Core-8-6C7CFF?style=for-the-badge&logo=dotnet&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL%20Server-EF%20Core-3CD3BC?style=for-the-badge&logo=microsoftsqlserver&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20Identity-FF8FB1?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![JS](https://img.shields.io/badge/Frontend-Vanilla%20JS-FFB86B?style=for-the-badge&logo=javascript&logoColor=white)
![AI](https://img.shields.io/badge/AI%20Tutor-Gemini%20%2B%20Offline-9A7BFF?style=for-the-badge&logo=googlegemini&logoColor=white)

**Digital Egypt Pioneers Initiative (DEPI) · Full Stack .NET Web Development**

*A programming e-learning platform: courses, learning tracks, quizzes, verifiable certificates and an AI tutor that only talks code.*

</div>

---

## 🎓 About the project

**EduHub** is an online learning platform for programmers. Students browse courses and learning tracks, watch lessons, take quizzes, track progress and earn **verifiable PDF certificates**. Instructors publish and manage courses from a studio, and admins moderate content and view analytics.

| 👩‍🎓 Students | 👨‍🏫 Instructors | 🛡️ Admins |
|---|---|---|
| Course catalog and learning tracks | Instructor studio (sections, lessons, attachments) | Course review and moderation |
| Cart, coupons and checkout | Course publishing workflow | Users and roles |
| Progress, quizzes, reviews | Student Q&A and discussions | Platform analytics |
| PDF certificates with public verification | Earnings overview | Certificate verification |
| 🤖 AI tutor (programming Q&A) | | |

## 🗺️ Project roadmap at a glance

<div align="center">

<img src="assets/eduhub-roadmap.png" alt="EduHub roadmap infographic" width="100%"/>

</div>

## ✨ Screenshots

<div align="center">

| Home | Learning tracks |
|:---:|:---:|
| <img src="assets/home.jpg" width="480"/> | <img src="assets/tracks.jpg" width="480"/> |

| AI tutor | Mobile |
|:---:|:---:|
| <img src="assets/ai-tutor.jpg" width="480"/> | <img src="assets/mobile.jpg" width="170"/> |

</div>

## 🗂️ Repository structure

The repository follows the DEPI documentation guidelines, one folder per part.

| # | Part | What is inside |
|:-:|------|----------------|
| 1️⃣ | 📋 [**Project Planning & Management**](01-Project-Planning-and-Management) | Proposal, plan, roles, risks, KPIs, **Gantt chart** (1.6) |
| 2️⃣ | 📚 [**Literature Review**](02-Literature-Review) | Technical overview, architecture comparison, standards, **feedback, improvements and grading criteria** (2.4) |
| 3️⃣ | 🧾 [**Requirements Gathering**](03-Requirements-Gathering) | Stakeholders, user stories, functional and non-functional requirements, **traceability matrix** (3.5) |
| 4️⃣ | 🧩 [**System Analysis & Design**](04-System-Analysis-and-Design) | 4.1 problem statement and use cases (+ 4.1b remaining use cases) · 4.2 database design (ERD, schema, SQL) · 4.3 DFD, sequence, activity, state and class diagrams · 4.4 UI/UX with real screenshots · 4.5 deployment and component diagrams · 4.6 full API docs, testing, CI/CD |
| 5️⃣ | 💻 [**Implementation**](05-Implementation) | **Source code** (`Backend`, `Frontend`, `Database`), 5.1 code guide, 5.2 version control, 5.3 deployment and execution |
| 6️⃣ | 🧪 [**Testing & QA**](06-Testing-and-QA) | Test plan, test cases (167 automated tests), bug reports |
| 7️⃣ | 🎤 [**Final Presentation & Reports**](07-Final-Presentation-and-Reports) | 7.1 user manual, 7.2 technical documentation, 7.3 presentation (PPTX and PDF), 7.4 demo video storyboard, 7.5 roadmap infographic |

## 🏗️ Architecture

```mermaid
flowchart LR
    A[🌐 Frontend<br/>HTML · CSS · JS] -->|REST + JWT| B[⚙️ ASP.NET Core 8 API]
    B --> C[🧠 Services<br/>Auth · Orders · AI · PDF]
    C --> D[🗄️ EF Core]
    D --> E[(SQL Server)]
    C --> F[🤖 Gemini / offline AI]
    C --> G[💳 Stripe]
    C --> H[📁 File storage]
    style A fill:#E4E9FF,stroke:#6C7CFF
    style B fill:#DCD3FF,stroke:#9A7BFF
    style C fill:#FFE3EE,stroke:#FF8FB1
    style E fill:#D5F5EF,stroke:#3CD3BC
```

Layered solution: `EduHub.Core` (entities, interfaces) → `EduHub.Data` (EF Core, migrations, seeding) → `EduHub.Services` (business logic) → `EduHub.Api` (controllers).

## 🚀 Run it locally

**Requirements:** .NET 8 SDK · SQL Server LocalDB (Windows) or Docker · Python 3 (or Node.js) · Visual Studio Code

**1. Backend** (creates the database and demo data on first run)
```bash
cd 05-Implementation/Backend/src/EduHub.Api
dotnet run --launch-profile http
```
API: http://localhost:5145 · Swagger: http://localhost:5145/swagger

**2. Frontend** (in a second terminal)
```bash
cd 05-Implementation/Frontend
python -m http.server 3000
```
Open **http://localhost:3000** 🎉

More options (Docker, manual SQL script, Gemini key, tests): [`05-Implementation/README.md`](05-Implementation/README.md)

### 🔑 Demo accounts

| Role | Email | Password |
|------|-------|----------|
| 🛡️ Admin | `admin@eduhub.local` | `Admin@12345` |
| 👨‍🏫 Instructor | `instructor@eduhub.local` | `Instructor@12345` |
| 👩‍🎓 Student | `student@eduhub.local` | `Student@12345` |

## 🧰 Tech stack

| Layer | Technologies |
|-------|--------------|
| Backend | ASP.NET Core 8 Web API, EF Core, ASP.NET Identity, JWT, FluentValidation |
| Database | SQL Server (LocalDB or Docker), code-first migrations |
| Frontend | Vanilla JavaScript SPA, hash routing, responsive CSS |
| AI | Gemini API with an offline programming knowledge engine |
| Payments | Stripe (demo mode available) |
| Testing | xUnit, Moq |

## 🔗 Links

- 🎬 Video demo: _add link here_
- 🌍 Live version: _add link here_
