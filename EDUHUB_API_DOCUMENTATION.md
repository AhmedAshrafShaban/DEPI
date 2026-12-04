# 📘 EduHub REST API — Complete Endpoint & Integration Guide

Welcome to the **EduHub API Reference Manual**. This document is designed for frontend developers, mobile engineers, QA testers, and backend integrators. It explains **when to use each endpoint**, **how to format requests**, **mandatory preconditions**, and **what causes requests to fail**.

---

## 📑 Table of Contents
1. [Global Architecture & Conventions](#1-global-architecture--conventions)
2. [Authentication & Identity Endpoints (`/api/auth`)](#2-authentication--identity-endpoints)
3. [Taxonomy & Categories (`/api/categories`)](#3-taxonomy--categories)
4. [Public Course Catalog & Discovery (`/api/courses`)](#4-public-course-catalog--discovery)
5. [Instructor Course Management (`/api/instructor/courses`)](#5-instructor-course-management)
6. [Instructor Curriculum Builder (`/api/instructor/...`)](#6-instructor-curriculum-builder)
7. [Student Video Streaming, Learning Progress & Telemetry (`/api/lessons`, `/api/courses`)](#7-student-video-streaming-learning-progress--telemetry)
8. [Student Notes, Bookmarks & Lecture Q&A Discussions (`/api/lessons/...`, `/api/discussions/...`, `/api/user/bookmarks`)](#8-student-notes-bookmarks--lecture-qa-discussions)
9. [Assessment & Automated Quiz Engine (`/api/quizzes`)](#9-assessment--automated-quiz-engine)
10. [Certificates & Public Verification (`/api/certificates`)](#10-certificates--public-verification)
11. [Course Reviews & Social Ratings (`/api/courses/.../reviews`, `/api/instructor/reviews/.../reply`)](#11-course-reviews--social-ratings)
12. [Commerce, Invoices & Instructor Earnings (`/api/checkout`, `/api/orders`, `/api/instructor/earnings`)](#12-commerce-invoices--instructor-earnings)
13. [Administrator Course Moderation (`/api/admin/courses`)](#13-administrator-course-moderation)
14. [Administrator Analytics & Financial CSV Export (`/api/admin/analytics`, `/api/admin/exports`)](#14-administrator-analytics--financial-csv-export)
15. [Troubleshooting & Error Matrix](#15-troubleshooting--error-matrix)

---

## 1. Global Architecture & Conventions

### Base URL
- **Local Development:** `https://localhost:7001` or `http://localhost:5000`
- **Content Type:** `application/json`

### Authentication Scheme
Protected endpoints require an `Authorization` header containing a valid JSON Web Token (JWT):
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
* **JWT Claims Included:**
  * `sub` / `userId`: Unique GUID of the user.
  * `email`: User's registered email address.
  * `role`: User role (`Student`, `Instructor`, `Admin`).

### Standard Error Response Format (RFC 7807)
All domain errors return an RFC 7807 `ProblemDetails` object:
```json
{
  "type": "about:blank",
  "title": "Conflict",
  "status": 409,
  "detail": "A course that is pending approval cannot be edited."
}
```

### Common HTTP Status Codes
| Status Code | Meaning | When It Happens |
| :--- | :--- | :--- |
| **200 OK** | Success | Request succeeded and returned data. |
| **201 Created** | Created | Resource successfully created (includes `Location` header). |
| **204 No Content** | Executed | Action performed with no payload to return (e.g., delete/reorder). |
| **400 Bad Request** | Validation Failure | Invalid JSON body, missing required fields, or illegal values. |
| **401 Unauthorized** | Authentication Failure | Missing, expired, or malformed Bearer token. |
| **403 Forbidden** | Authorization Failure | Valid token, but wrong role or caller does not own the resource. |
| **404 Not Found** | Missing Resource | The requested entity ID does not exist in the database. |
| **409 Conflict** | Business Rule Conflict | Duplicate unique key or illegal state-machine transition. |
| **502 Bad Gateway** | External Failure | Third-party service (e.g. Stripe) failed or was unreachable. |

---

## 2. Authentication & Identity Endpoints

### 2.1 Register New Account
- **Route:** `POST /api/auth/register`
- **Access:** Anonymous / Public
- **When to Use:** When a new user signs up on EduHub as a `Student` or `Instructor`.

#### Request Body
```json
{
  "fullName": "Jane Doe",
  "email": "jane@example.com",
  "password": "Password123!",
  "role": "Student"
}
```
*Note: `role` must be either `"Student"` or `"Instructor"`. If omitted, defaults to `"Student"`.*

#### Success Response (201 Created)
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresAt": "2026-11-29T12:00:00Z",
  "user": {
    "userId": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    "email": "jane@example.com",
    "fullName": "Jane Doe",
    "role": "Student"
  }
}
```

#### Why it can fail
- **400 Bad Request:** Password does not meet security requirements (min 6 chars, uppercase, lowercase, digit, non-alphanumeric) or invalid email format.
- **409 Conflict:** The email address is already registered in the system.

---

### 2.2 User Login
- **Route:** `POST /api/auth/login`
- **Access:** Anonymous / Public
- **When to Use:** Authenticating an existing user to obtain a JWT Bearer token.

#### Request Body
```json
{
  "email": "jane@example.com",
  "password": "Password123!"
}
```

#### Success Response (200 OK)
Returns the same payload as registration (JWT token + user profile).

#### Why it can fail
- **400 Bad Request:** Missing email or password.
- **401 Unauthorized:** Invalid email or password, or account is locked out.

---

### 2.3 Get Current User Profile
- **Route:** `GET /api/auth/me`
- **Access:** Authenticated (`Student`, `Instructor`, or `Admin`)
- **When to Use:** On frontend application startup to check if the stored session token is valid and refresh the logged-in user's profile.

#### Success Response (200 OK)
```json
{
  "userId": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
  "email": "jane@example.com",
  "fullName": "Jane Doe",
  "role": "Student"
}
```

#### Why it can fail
- **401 Unauthorized:** Missing or expired `Bearer` token.
- **404 Not Found:** User account was deleted from the database.

---

## 3. Taxonomy & Categories

### 3.1 Get All Categories Hierarchy
- **Route:** `GET /api/categories`
- **Access:** Anonymous / Public
- **When to Use:** Populating navigation menus, homepage category pills, and course search filters.

#### Success Response (200 OK)
```json
[
  {
    "categoryId": 1,
    "name": "Software Engineering",
    "description": "Programming, backend, frontend, and cloud computing",
    "subcategories": [
      {
        "categoryId": 2,
        "name": ".NET & C#",
        "description": "ASP.NET Core, Clean Architecture, and Entity Framework",
        "subcategories": []
      }
    ]
  }
]
```

---

### 3.2 Get Category by ID
- **Route:** `GET /api/categories/{id}`
- **Access:** Anonymous / Public
- **When to Use:** Dedicated category landing page showing description and child subcategories.

#### Why it can fail
- **404 Not Found:** Specified `id` does not exist.

---

## 4. Public Course Catalog & Discovery

### 4.1 Search & Filter Catalog Courses
- **Route:** `GET /api/courses`
- **Access:** Anonymous / Public
- **When to Use:** The main marketplace browse page, search bar autocomplete, and filtered course listings.

#### Query Parameters
| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `searchTerm` | string | `null` | Filters title and description (case-insensitive). |
| `categoryId` | int | `null` | Filters by category ID. |
| `minPrice` | decimal | `null` | Minimum price filter. |
| `maxPrice` | decimal | `null` | Maximum price filter. |
| `sortBy` | string | `"newest"` | Options: `"newest"`, `"price_asc"`, `"price_desc"`, `"title"`. |
| `page` | int | `1` | 1-based page index. |
| `pageSize` | int | `12` | Results per page (max 50). |

#### Success Response (200 OK)
```json
{
  "items": [
    {
      "courseId": 10,
      "title": "Mastering ASP.NET Core 8 & Clean Architecture",
      "shortDescription": "Production-grade microservices and DDD patterns.",
      "price": 49.99,
      "thumbnailUrl": "https://cdn.eduhub.com/thumbnails/c10.png",
      "instructorName": "Dr. Sarah Connor",
      "categoryName": ".NET & C#",
      "createdAt": "2026-11-20T10:00:00Z"
    }
  ],
  "pageNumber": 1,
  "pageSize": 12,
  "totalCount": 1,
  "totalPages": 1,
  "hasPreviousPage": false,
  "hasNextPage": false
}
```

---

### 4.2 Get Public Course Details & Curriculum
- **Route:** `GET /api/courses/{id}`
- **Access:** Anonymous / Public
- **When to Use:** Course sales landing page before purchase. Allows students to see the syllabus, sections, lessons, and durations.

#### Security & Privacy Rule
⚠️ **Crucial Security Measure:** The public curriculum response **NEVER** includes `VideoBlobUrl` or quiz answers. Protected media is only returned through authenticated streaming endpoints after verifying an active student enrollment.

#### Success Response (200 OK)
```json
{
  "courseId": 10,
  "title": "Mastering ASP.NET Core 8 & Clean Architecture",
  "description": "Full course description...",
  "price": 49.99,
  "thumbnailUrl": "https://cdn.eduhub.com/thumbnails/c10.png",
  "instructorName": "Dr. Sarah Connor",
  "categoryName": ".NET & C#",
  "createdAt": "2026-11-20T10:00:00Z",
  "sections": [
    {
      "sectionId": 101,
      "title": "Section 1: Introduction",
      "displayOrder": 1,
      "lessons": [
        {
          "lessonId": 501,
          "title": "Architecture Overview",
          "displayOrder": 1,
          "durationMinutes": 15,
          "isPreview": true
        }
      ]
    }
  ]
}
```

#### Why it can fail
- **404 Not Found:** Course does not exist or its status is **not** `Published` (draft courses cannot be seen publicly).

---

## 5. Instructor Course Management

All endpoints in this section require role: `[Authorize(Roles = "Instructor")]`.

### 5.1 Create Course Draft
- **Route:** `POST /api/instructor/courses`
- **When to Use:** When an instructor begins creating a new course.

#### Request Body
```json
{
  "title": "Cloud Native Kubernetes",
  "description": "Hands-on guide to container orchestration.",
  "price": 89.99,
  "categoryId": 1
}
```

#### Success Response (201 Created)
Returns `InstructorCourseSummaryDto` with `status: "Draft"`.

#### Why it can fail
- **400 Bad Request:** Missing title or price is negative.
- **403 Forbidden:** Authenticated user is a `Student`, not an `Instructor`.
- **404 Not Found:** `categoryId` does not exist.

---

### 5.2 List Instructor's Own Courses
- **Route:** `GET /api/instructor/courses`
- **When to Use:** Instructor dashboard to view all courses they have authored, with their current statuses (`Draft`, `PendingApproval`, `Published`, `Archived`).

---

### 5.3 Get Detailed Course Draft & Curriculum
- **Route:** `GET /api/instructor/courses/{id}`
- **When to Use:** Opening the course editor studio to edit curriculum, lessons, and quizzes.

#### Why it can fail
- **403 Forbidden:** The course was authored by a different instructor.
- **404 Not Found:** Course ID does not exist.

---

### 5.4 Update Course Metadata
- **Route:** `PUT /api/instructor/courses/{id}`
- **When to Use:** Updating title, description, price, or category.

#### Why it can fail
- **403 Forbidden:** Caller is not the course owner.
- **404 Not Found:** Course or category not found.
- **409 Conflict:** Course is currently in `PendingApproval` state (metadata is locked during admin review).

---

### 5.5 Submit Course for Admin Approval
- **Route:** `POST /api/instructor/courses/{id}/submit-for-review`
- **When to Use:** When the instructor has finished adding curriculum and wants to publish the course.

#### State Machine Transition
`Draft` ➡️ `PendingApproval`

#### Why it can fail
- **400 Bad Request:** Course is incomplete (missing description or category).
- **403 Forbidden:** Caller is not the course author.
- **409 Conflict:** Course is not in `Draft` state (e.g. already submitted or already published).

---

## 6. Instructor Curriculum Builder

All endpoints in this section require role: `[Authorize(Roles = "Instructor")]` and verify course ownership.

### 6.1 Section Operations
| Method | Route | Description | Fails With |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/instructor/courses/{courseId}/sections` | Creates a new module/section. | 400 (empty title), 403 (not owner), 404 (course not found), 409 (course is pending review). |
| `PUT` | `/api/instructor/sections/{sectionId}` | Updates section title. | 400 (empty title), 403, 404, 409. |
| `DELETE` | `/api/instructor/sections/{sectionId}` | Cascades and removes section + lessons + quizzes. | 403, 404, 409. |
| `PUT` | `/api/instructor/courses/{courseId}/sections/reorder` | Batch updates display orders. | 400 (invalid list), 403, 404, 409. |

#### Reorder Payload Example
```json
[
  { "id": 101, "newOrder": 1 },
  { "id": 102, "newOrder": 2 }
]
```

---

### 6.2 Lesson Operations
| Method | Route | Description | Fails With |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/instructor/sections/{sectionId}/lessons` | Adds a lecture/lesson. | 400 (empty title, negative duration), 403, 404, 409. |
| `PUT` | `/api/instructor/lessons/{lessonId}` | Updates title, duration, preview flag. | 400, 403, 404, 409. |
| `DELETE` | `/api/instructor/lessons/{lessonId}` | Removes lesson. | 403, 404, 409. |
| `PUT` | `/api/instructor/sections/{sectionId}/lessons/reorder` | Batch updates lesson display orders. | 400, 403, 404, 409. |

---

## 7. Student Video Streaming, Learning Progress & Telemetry

Protected endpoints require a valid JWT bearer token.

### 7.1 Stream Lesson Video (Azure Blob SAS URL with Dynamic Validity)
- **Route:** `GET /api/lessons/{id}/stream`
- **Access:** `[Authorize]` (Students, Instructors, Admins, or Free Preview visitors)
- **When to Use:** When a student enters the lecture room and the video player (Video.js, Plyr, HTML5 `<video>`) loads the media source.
- **Security & Anti-Piracy Architecture:**
  - Raw video files reside in a **strictly private Azure Blob Storage container** (`course-videos`). Direct public HTTP access is permanently disabled.
  - Generates an ephemeral, read-only Shared Access Signature (SAS) URL signed by Azure HMAC-SHA256.
  - The heavy video streaming bytes flow directly from Azure CDN/Storage to the student's browser via `HTTP 206 Partial Content`, ensuring zero bandwidth bottleneck on the EduHub Web API.

#### Dynamic Expiration Formula
To ensure students are never interrupted during long lectures (or when pausing to take notes), the token validity is dynamically calculated:
$$\text{Token Validity} = \text{Lesson Duration} + \text{45 Minutes Extra Margin}$$
*(Minimum baseline: 60 minutes)*
- **10-minute lecture:** Token is valid for **60 minutes**.
- **90-minute lecture:** Token is valid for **135 minutes** (2 hours 15 minutes).
- **3-hour workshop:** Token is valid for **225 minutes** (3 hours 45 minutes).

#### Strategy B: Silent Background Refresh (Frontend Integration Guide) 🔄
The endpoint returns an explicit `expiresAtUtc` timestamp in ISO-8601 format. Frontend players should implement silent background renewal:
1. When the player starts, note `expiresAtUtc`.
2. Set a timer to trigger **5 minutes before `expiresAtUtc`**.
3. When the timer fires, the frontend silently issues a background `GET /api/lessons/{id}/stream`.
4. Update the player's underlying source URL with the newly returned `streamUrl` without pausing or restarting the video buffer. Playback continues 100% seamlessly.

#### Free Preview Policy
- **First Lesson:** The very first lesson of Section 1 (`DisplayOrder == 1` in Section `DisplayOrder == 1`) serves as a free marketing preview. Unenrolled authenticated users can stream it.
- **Free Courses:** Any course with `Price == 0` is streamable by all authenticated students.
- **Author Instructors & Admins:** Can stream any lesson for authoring, QA, and moderation without requiring student enrollment.

#### Success Response (200 OK)
```json
{
  "lessonId": 30,
  "lessonTitle": "Deep Dive into ASP.NET Core Middleware",
  "streamUrl": "https://eduhubstorage.blob.core.windows.net/course-videos/module1/deep_dive.mp4?sp=r&st=2026-11-29T02%3A25%3A00Z&se=2026-11-29T04%3A40%3A00Z&spr=https&sv=2023-11-03&sr=b&sig=m4k7...",
  "expiresAtUtc": "2026-11-29T04:40:00Z",
  "durationSeconds": 5400,
  "isFreePreview": false
}
```

#### Why it can fail
- **400 Bad Request:** Lesson does not have a video stream configured (`VideoBlobUrl` is null or empty).
- **401 Unauthorized:** Missing or expired Bearer token.
- **403 Forbidden:** The student has not purchased / enrolled in this course and the lesson is not a free preview.
- **404 Not Found:** `lessonId` does not exist or its parent course was deleted.

---

### 7.2 Get My Course Progress
- **Route:** `GET /api/courses/{courseId}/my-progress`
- **When to Use:** When an enrolled student enters the course player to display the progress bar, completion checkmarks, and completion percentage.

#### Success Response (200 OK)
```json
{
  "enrollmentId": 25,
  "courseId": 10,
  "progressPercentage": 75.00,
  "isCompleted": false,
  "completedLessonsCount": 3,
  "totalLessonsCount": 4,
  "completedLessonIds": [501, 502, 503]
}
```

#### Why it can fail
- **401 Unauthorized:** Missing Bearer token.
- **403 Forbidden:** The student has not purchased / enrolled in this course.
- **404 Not Found:** Course does not exist.

---

### 7.3 Mark Lesson Completed
- **Route:** `POST /api/lessons/{lessonId}/complete`
- **When to Use:** When a student finishes watching a video lecture or checks off a lesson.

#### Automated Completion & Event Trigger
1. Marks `LessonProgress.IsCompleted = true`.
2. Recalculates `Enrollment.ProgressPercentage` (clamped 0 to 100%).
3. Fires `LessonProgressUpdatedEvent`.
4. **Milestone:** If `ProgressPercentage` reaches **100%**, `Enrollment.IsCompleted = true` and `CourseCompletedEvent` is fired once, triggering background certificate generation!

#### Success Response (200 OK)
```json
{
  "enrollmentId": 25,
  "lessonId": 504,
  "isLessonCompleted": true,
  "courseProgressPercentage": 100.00,
  "isCourseCompleted": true
}
```

#### Why it can fail
- **403 Forbidden:** Student is not enrolled in the course containing this lesson.
- **404 Not Found:** `lessonId` does not exist.

---

### 7.4 Unmark Lesson Completed
- **Route:** `DELETE /api/lessons/{lessonId}/complete`
- **When to Use:** If a student accidentally checked a lesson or wants to mark it incomplete.
- **Behavior:** Clears completion timestamp, recalculates progress percentage.

---

## 8. Student Notes, Bookmarks & Lecture Q&A Discussions

All interaction endpoints require authentication via Bearer token (`[Authorize]`).

### 8.1 List My Notes for a Lesson
- **Route:** `GET /api/lessons/{lessonId}/notes`
- **Access:** `[Authorize]` (Enrolled student only)
- **When to Use:** When the student opens the "Notes" tab in the video player to see all their private notes sorted by video timestamp.
- **Success Response (200 OK):**
```json
[
  {
    "noteId": 12,
    "lessonId": 30,
    "videoTimestampSeconds": 245,
    "textContent": "Explanation of Scoped vs Transient lifetimes in DI container.",
    "createdAt": "2026-11-29T02:30:00Z",
    "updatedAt": null
  }
]
```

#### Why it can fail
- **401 Unauthorized:** Missing Bearer token.
- **403 Forbidden:** Student is not enrolled in the course.
- **404 Not Found:** `lessonId` does not exist.

---

### 8.2 Create Timestamped Note
- **Route:** `POST /api/lessons/{lessonId}/notes`
- **Access:** `[Authorize]` (Enrolled student only)
- **When to Use:** When the student clicks "Add Note at [MM:SS]".
- **Auto-clamping:** If the student's timestamp exceeds the lesson video duration, it is automatically clamped to the duration limit.
- **Request Body:**
```json
{
  "videoTimestampSeconds": 245,
  "textContent": "Explanation of Scoped vs Transient lifetimes in DI container."
}
```

#### Success Response (201 Created): Returns created `LessonNoteDto`.

#### Why it can fail
- **400 Bad Request:** Empty `textContent` or negative `videoTimestampSeconds`.
- **403 Forbidden:** Student is not enrolled in the course.

---

### 8.3 Update & Delete Note
- **Update Route:** `PUT /api/lessons/notes/{noteId}`
- **Delete Route:** `DELETE /api/lessons/notes/{noteId}`
- **Security:** Verified ownership check (`Enrollment.StudentId == currentUserId`). Other students cannot view, edit, or delete notes.

---

### 8.4 Toggle Lesson Bookmark
- **Route:** `POST /api/lessons/{lessonId}/bookmark`
- **Access:** `[Authorize]` (Enrolled student only)
- **When to Use:** When a student clicks the bookmark / star icon on a lesson.
- **Behavior:** Idempotent toggle — if the lesson is already bookmarked, it removes it (`isBookmarked: false`); if not bookmarked, it adds it (`isBookmarked: true`).
- **Success Response (200 OK):**
```json
{
  "lessonId": 30,
  "isBookmarked": true
}
```

---

### 8.5 List My Bookmarked Lessons
- **Route:** `GET /api/user/bookmarks`
- **Access:** `[Authorize]` (Any authenticated student)
- **When to Use:** When rendering the student's personal learning dashboard "Saved Lectures" tab across all enrolled courses.

#### Success Response (200 OK):
```json
[
  {
    "bookmarkId": 3,
    "lessonId": 30,
    "lessonTitle": "Deep Dive into ASP.NET Core Middleware",
    "courseId": 10,
    "courseTitle": "Mastering ASP.NET Core 8 & Clean Architecture",
    "createdAt": "2026-11-29T02:30:00Z"
  }
]
```

---

### 8.6 List Lesson Discussion Threads
- **Route:** `GET /api/lessons/{lessonId}/discussions`
- **Access:** `[Authorize]` (Enrolled students, course instructor, or admins)
- **When to Use:** When rendering the Q&A / Community tab below or beside a video lecture.
- **Success Response (200 OK):**
```json
[
  {
    "threadId": 105,
    "lessonId": 30,
    "userId": "usr_student123",
    "authorName": "Alice Johnson",
    "title": "Why do we inject IUnitOfWork as Scoped?",
    "questionBody": "Can someone clarify why Unit of Work is Scoped and not Singleton?",
    "isResolved": true,
    "createdAt": "2026-11-29T02:00:00Z",
    "replyCount": 1,
    "replies": [
      {
        "replyId": 201,
        "threadId": 105,
        "userId": "usr_instructor42",
        "authorName": "Dr. Sarah Connor",
        "replyBody": "DbContext is scoped per HTTP request to ensure thread safety and transaction boundaries.",
        "isInstructorResponse": true,
        "createdAt": "2026-11-29T02:15:00Z"
      }
    ]
  }
]
```

---

### 8.7 Post Question Thread
- **Route:** `POST /api/lessons/{lessonId}/discussions`
- **Access:** `[Authorize]` (Enrolled students or course instructor)
- **Request Body:**
```json
{
  "title": "Why do we inject IUnitOfWork as Scoped?",
  "questionBody": "Can someone clarify why Unit of Work is Scoped and not Singleton?"
}
```

---

### 8.8 Reply to Thread (Instructor Badging)
- **Route:** `POST /api/discussions/{threadId}/replies`
- **Automatic Instructor Badging:** If the replier is the course instructor (`course.InstructorId == userId`), `isInstructorResponse` is automatically set to `true`, allowing frontend clients to render a verified green badge!
- **Request Body:**
```json
{
  "replyBody": "DbContext is scoped per HTTP request to ensure thread safety and transaction boundaries."
}
```

---

### 8.9 Toggle Resolved Status
- **Route:** `PATCH /api/discussions/{threadId}/resolve`
- **Access:** Restricted to thread author or course instructor.

---

## 9. Assessment & Automated Quiz Engine

Supports multiple question types (`SingleChoice`, `MultipleChoice`, `TrueFalse`).

### 9.1 Create Quiz (Instructor)
- **Route:** `POST /api/instructor/sections/{sectionId}/quizzes`
- **Access:** `[Authorize(Roles = "Instructor")]`

#### Request Body
```json
{
  "title": "C# Memory Management Quiz",
  "passingScorePercentage": 80
}
```

---

### 9.2 Add Question & Options (Instructor)
- **Route:** `POST /api/instructor/quizzes/{quizId}/questions`
- **Access:** `[Authorize(Roles = "Instructor")]`

#### Request Body (Single Choice Example)
```json
{
  "text": "Where are reference types allocated by default in .NET?",
  "questionType": "SingleChoice",
  "explanation": "Reference types are allocated on the managed Garbage Collector heap.",
  "options": [
    { "text": "Managed Heap", "isCorrect": true },
    { "text": "Stack", "isCorrect": false },
    { "text": "CPU Registers", "isCorrect": false }
  ]
}
```

#### Request Body (Multiple Choice Example)
```json
{
  "text": "Which of the following are value types in C#?",
  "questionType": "MultipleChoice",
  "explanation": "int and struct are value types; class is a reference type.",
  "options": [
    { "text": "int", "isCorrect": true },
    { "text": "struct", "isCorrect": true },
    { "text": "class", "isCorrect": false }
  ]
}
```

#### Why it can fail
- **400 Bad Request:**
  - Fewer than 2 options provided.
  - No correct option marked.
  - More than 1 option marked correct for `SingleChoice` or `TrueFalse`.
- **403 Forbidden:** Caller does not own the course.
- **409 Conflict:** Course is in `PendingApproval` state.

---

### 9.3 Get Quiz For Exam (Student)
- **Route:** `GET /api/quizzes/{quizId}`
- **Access:** `[Authorize(Roles = "Student")]`
- **Security Guarantee:** Sanitizes all questions. **Hides `isCorrect` flags and explanations** so students cannot view answers in browser developer tools.

#### Success Response (200 OK)
```json
{
  "quizId": 5,
  "sectionId": 101,
  "title": "C# Memory Management Quiz",
  "passingScorePercentage": 80,
  "totalQuestions": 1,
  "questions": [
    {
      "questionId": 42,
      "text": "Where are reference types allocated by default in .NET?",
      "questionType": "SingleChoice",
      "displayOrder": 1,
      "options": [
        { "optionId": 1001, "text": "Managed Heap", "displayOrder": 1 },
        { "optionId": 1002, "text": "Stack", "displayOrder": 2 },
        { "optionId": 1003, "text": "CPU Registers", "displayOrder": 3 }
      ]
    }
  ]
}
```

#### Why it can fail
- **403 Forbidden:** Student is not actively enrolled in the course.

---

### 9.4 Submit Quiz & Instant Automated Grading
- **Route:** `POST /api/quizzes/{quizId}/submit`
- **Access:** `[Authorize(Roles = "Student")]`
- **When to Use:** When a student clicks "Submit Exam". The system evaluates all questions against answer keys in real-time.

#### Request Body
```json
{
  "answers": [
    {
      "questionId": 42,
      "selectedOptionIds": [1001]
    }
  ]
}
```

#### Success Response (200 OK)
```json
{
  "quizId": 5,
  "quizTitle": "C# Memory Management Quiz",
  "scorePercentage": 100,
  "passingScorePercentage": 80,
  "passed": true,
  "totalQuestions": 1,
  "correctAnswersCount": 1,
  "questions": [
    {
      "questionId": 42,
      "questionText": "Where are reference types allocated by default in .NET?",
      "isCorrect": true,
      "explanation": "Reference types are allocated on the managed Garbage Collector heap.",
      "selectedOptionIds": [1001],
      "correctOptionIds": [1001]
    }
  ]
}
```

#### Why it can fail
- **400 Bad Request:** Quiz has no questions configured.
- **403 Forbidden:** Student is not enrolled in the course.
- **404 Not Found:** Quiz ID does not exist.

---

## 10. Certificates & Public Verification

### 10.1 List My Earned Certificates
- **Route:** `GET /api/certificates/my-certificates`
- **Access:** `[Authorize(Roles = "Student")]`
- **When to Use:** Student profile or "Achievements" tab to view all completed course certificates.

#### Success Response (200 OK)
```json
[
  {
    "certificateId": 1,
    "enrollmentId": 25,
    "certificateGuid": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "studentId": "user-guid-123",
    "studentName": "Jane Doe",
    "courseId": 10,
    "courseTitle": "Mastering ASP.NET Core 8",
    "issuedDate": "2026-11-29T01:30:00Z",
    "verificationHash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "pdfBlobUrl": "https://storage.eduhub.com/certificates/3fa85f64-5717-4562-b3fc-2c963f66afa6.pdf",
    "verificationUrl": "https://eduhub.com/verify-certificate/3fa85f64-5717-4562-b3fc-2c963f66afa6"
  }
]
```

---

### 10.2 Get Single Certificate
- **Route:** `GET /api/certificates/{certificateId}`
- **Access:** `[Authorize(Roles = "Student")]`
- **When to Use:** Opening the full certificate view or downloading the PDF URL.

#### Why it can fail
- **403 Forbidden:** The certificate belongs to another student.
- **404 Not Found:** Certificate ID not found.

---

### 10.3 Public Certificate Authenticity Verification
- **Route:** `GET /api/certificates/verify/{guid}`
- **Access:** Anonymous / Public
- **When to Use:** Anyone (employers, LinkedIn recruiters, academic evaluators) verifying if a certificate is authentic and has not been forged.

#### Success Response (200 OK)
```json
{
  "isValid": true,
  "certificateGuid": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "studentName": "Jane Doe",
  "courseTitle": "Mastering ASP.NET Core 8",
  "issuedDate": "2026-11-29T01:30:00Z",
  "verificationHash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "message": "Certificate is authentic and valid."
}
```

#### Why it can fail
- **404 Not Found:** Returns `isValid: false` if the GUID does not match any certificate in the system.
---

## 11. Course Reviews & Social Ratings

### 11.1 Submit Course Review & Star Rating
- **Route:** `POST /api/courses/{courseId}/reviews`
- **Access:** `[Authorize(Roles = "Student")]`
- **When to Use:** When an enrolled student rates a course (1 to 5 stars) and writes feedback.

#### Preconditions
1. Caller must have an active enrollment in the course (`/api/checkout/create-session`).
2. Student can review each course at most **once** (enforced by database unique constraint `(CourseId, StudentId)`).

#### Request Body
```json
{
  "rating": 5,
  "comment": "Exceptional course! Clear architecture concepts and practical code."
}
```

#### Success Response (201 Created)
```json
{
  "reviewId": 12,
  "courseId": 10,
  "studentId": "user-guid-123",
  "studentName": "Jane Doe",
  "rating": 5,
  "comment": "Exceptional course! Clear architecture concepts and practical code.",
  "createdAt": "2026-11-29T01:45:00Z",
  "instructorReply": null,
  "instructorRepliedAt": null
}
```

#### Why it can fail
- **400 Bad Request:** Rating outside 1-5 range or empty comment.
- **401 Unauthorized:** Missing Bearer token.
- **403 Forbidden:** Student is not enrolled in this course.
- **404 Not Found:** `courseId` does not exist.
- **409 Conflict:** Student has already reviewed this course.

---

### 11.2 Instructor Reply to Review
- **Route:** `POST /api/instructor/reviews/{reviewId}/reply`
- **Access:** `[Authorize(Roles = "Instructor")]`
- **When to Use:** When the course instructor posts a public reply or thank-you message to a student's review.

#### Request Body
```json
{
  "reply": "Thank you so much Jane! Really glad the Clean Architecture modules helped."
}
```

#### Success Response (200 OK)
Returns the updated `CourseReviewDto` with `instructorReply` and `instructorRepliedAt`.

#### Why it can fail
- **400 Bad Request:** Empty reply text.
- **401 Unauthorized:** Missing Bearer token.
- **403 Forbidden:** Authenticated instructor is not the author of the course that was reviewed.
- **404 Not Found:** `reviewId` does not exist.

---

### 11.3 Get Public Course Reviews & Rating Breakdown
- **Route:** `GET /api/courses/{courseId}/reviews`
- **Access:** Anonymous / Public
- **When to Use:** Course landing page to display the overall star rating (e.g. 4.8 / 5.0), the 5-star percentage breakdown, and the paginated list of reviews with instructor replies.

#### Query Parameters
- `page` (int, default `1`)
- `pageSize` (int, default `10`, clamped 1-50)

#### Success Response (200 OK)
```json
{
  "courseId": 10,
  "averageRating": 4.8,
  "totalReviews": 25,
  "breakdown": {
    "fiveStarCount": 20,
    "fourStarCount": 4,
    "threeStarCount": 1,
    "twoStarCount": 0,
    "oneStarCount": 0,
    "fiveStarPercentage": 80.0,
    "fourStarPercentage": 16.0,
    "threeStarPercentage": 4.0,
    "twoStarPercentage": 0.0,
    "oneStarPercentage": 0.0
  },
  "items": [
    {
      "reviewId": 12,
      "courseId": 10,
      "studentId": "user-guid-123",
      "studentName": "Jane Doe",
      "rating": 5,
      "comment": "Exceptional course! Clear architecture concepts and practical code.",
      "createdAt": "2026-11-29T01:45:00Z",
      "instructorReply": "Thank you so much Jane!",
      "instructorRepliedAt": "2026-11-29T01:48:00Z"
    }
  ],
  "pageNumber": 1,
  "pageSize": 10,
  "totalPages": 3
}
```

#### Why it can fail
- **404 Not Found:** `courseId` does not exist.

---

## 12. Commerce, Invoices & Instructor Earnings

### 12.1 Create Checkout Session
- **Route:** `POST /api/checkout/create-session`
- **Access:** `[Authorize(Roles = "Student")]`
- **When to Use:** When a student clicks "Checkout" in their cart. Applies discount strategies (percentage, fixed amount, free coupon) and initiates Stripe checkout.

#### Request Body
```json
{
  "courseIds": [10, 12],
  "couponCode": "BLACKFRIDAY50"
}
```

#### Success Response (200 OK)
```json
{
  "orderId": 801,
  "totalAmount": 49.99,
  "discountAmount": 50.00,
  "checkoutUrl": "https://checkout.stripe.com/c/pay/cs_test_a1b2c3d4..."
}
```
*Note: If a 100% discount coupon is applied, `checkoutUrl` is `null` and the student is enrolled immediately without visiting Stripe.*

#### Why it can fail
- **400 Bad Request:** Invalid coupon code or cart has no courses.
- **404 Not Found:** One or more courses in `courseIds` do not exist.
- **409 Conflict:** The student is already enrolled in one of the selected courses.
- **502 Bad Gateway:** Stripe payment gateway error.

---

### 12.2 Stripe Webhook Receiver
- **Route:** `POST /api/webhooks/stripe`
- **Access:** Anonymous / Public (Protected by cryptographic signature)
- **Header Required:** `Stripe-Signature: t=1614555845,v1=...`
- **When to Use:** Triggered automatically by Stripe servers when a payment succeeds (`checkout.session.completed`).
- **Guarantees:**
  - Idempotent: Duplicate webhook calls acknowledge without duplicate enrollments.
  - Atomic: Runs inside a SQL transaction creating the `Order`, `OrderDetails`, and `Enrollment` records.

---

### 12.3 Student Order History
- **Route:** `GET /api/orders/my-orders`
- **Access:** `[Authorize(Roles = "Student")]`
- **When to Use:** The student's "Order History" or "Invoices" page. Shows previous purchases, dates, payment status, invoice reference numbers, and line items.

#### Success Response (200 OK)
```json
[
  {
    "orderId": 801,
    "invoiceNumber": "INV-20261129-00801",
    "createdAt": "2026-11-29T01:30:00Z",
    "totalAmount": 49.99,
    "paymentStatus": "Paid",
    "items": [
      {
        "detailId": 1201,
        "courseId": 10,
        "courseTitle": "Mastering ASP.NET Core 8",
        "unitPrice": 99.99,
        "discountAmount": 50.00,
        "finalPrice": 49.99
      }
    ]
  }
]
```

#### Why it can fail
- **401 Unauthorized:** Missing Bearer token.
- **403 Forbidden:** Caller is not in the `Student` role.

---

### 12.4 Get Order by ID
- **Route:** `GET /api/orders/{orderId}`
- **Access:** `[Authorize(Roles = "Student")]`
- **When to Use:** Viewing or downloading an individual invoice receipt.

#### Why it can fail
- **401 Unauthorized:** Missing Bearer token.
- **403 Forbidden:** The order was placed by another student.
- **404 Not Found:** `orderId` does not exist.

---

### 12.5 Instructor Earnings Ledger
- **Route:** `GET /api/instructor/earnings`
- **Access:** `[Authorize(Roles = "Instructor")]`
- **When to Use:** Instructor revenue and sales dashboard. Calculates gross sales across all courses authored by the instructor, deducts the 20% platform commission fee, and displays the 80% net balance.

#### Success Response (200 OK)
```json
{
  "instructorId": "inst-guid-42",
  "totalGrossRevenue": 1000.00,
  "totalNetEarnings": 800.00,
  "totalPlatformFee": 200.00,
  "platformCommissionRate": 0.20,
  "instructorShareRate": 0.80,
  "totalSalesCount": 10,
  "totalStudentsEnrolled": 8,
  "courses": [
    {
      "courseId": 10,
      "courseTitle": "Mastering ASP.NET Core 8",
      "price": 99.99,
      "salesCount": 10,
      "grossRevenue": 1000.00,
      "netEarnings": 800.00,
      "platformFee": 200.00,
      "enrolledStudentsCount": 8
    }
  ]
}
```

#### Why it can fail
- **401 Unauthorized:** Missing Bearer token.
- **403 Forbidden:** Caller is not an `Instructor`.

---

## 13. Administrator Course Moderation

All endpoints in this section require role: `[Authorize(Roles = "Admin")]`.

### 13.1 Pending Approval Course Queue
- **Route:** `GET /api/admin/courses/pending`
- **Access:** `[Authorize(Roles = "Admin")]`
- **When to Use:** Administrator moderation dashboard. Displays all submitted courses waiting for review, with instructor names, categories, and curriculum counts (sections and lessons).

#### Success Response (200 OK)
```json
[
  {
    "courseId": 10,
    "title": "Mastering ASP.NET Core 8 & Clean Architecture",
    "description": "Production-grade microservices and DDD patterns.",
    "price": 49.99,
    "instructorId": "inst-guid-42",
    "instructorName": "Dr. Sarah Connor",
    "categoryId": 2,
    "categoryName": ".NET & C#",
    "createdAt": "2026-11-20T10:00:00Z",
    "sectionsCount": 4,
    "lessonsCount": 24
  }
]
```

#### Why it can fail
- **401 Unauthorized:** Missing Bearer token.
- **403 Forbidden:** Caller does not have the `Admin` role.

---

### 13.2 Approve & Publish Course
- **Route:** `POST /api/admin/courses/{id}/approve`
- **Access:** `[Authorize(Roles = "Admin")]`
- **When to Use:** When the administrator reviews and approves a submitted course.
- **State Machine Transition:** `PendingApproval` ➡️ `Published`.
- **Result:** The course immediately appears in the public search catalog (`/api/courses`) and becomes purchasable (`IsPurchasable = true`).

#### Success Response (200 OK)
```json
{
  "courseId": 10,
  "title": "Mastering ASP.NET Core 8 & Clean Architecture",
  "status": "Published",
  "message": "Course approved and published to the public marketplace.",
  "processedAtUtc": "2026-11-29T02:05:00Z"
}
```

#### Why it can fail
- **401 Unauthorized:** Missing Bearer token.
- **403 Forbidden:** Caller is not an `Admin`.
- **404 Not Found:** `id` does not exist.
- **409 Conflict:** Course is not in `PendingApproval` state (e.g., already `Published` or still in `Draft`).

---

### 13.3 Reject Course With Feedback
- **Route:** `POST /api/admin/courses/{id}/reject`
- **Access:** `[Authorize(Roles = "Admin")]`
- **When to Use:** When the administrator reviews a course and finds it fails quality standards (e.g. poor audio, missing descriptions, broken syllabus).
- **State Machine Transition:** `PendingApproval` ➡️ `Draft`.
- **Result:** Course metadata is unlocked so the instructor can make the required revisions.

#### Request Body
```json
{
  "reason": "Please re-record the audio for Section 2 Lesson 3, as there is significant background noise."
}
```

#### Success Response (200 OK)
```json
{
  "courseId": 10,
  "title": "Mastering ASP.NET Core 8 & Clean Architecture",
  "status": "Draft",
  "message": "Course rejected and reverted to Draft. Feedback: Please re-record the audio for Section 2 Lesson 3...",
  "processedAtUtc": "2026-11-29T02:05:00Z"
}
```

#### Why it can fail
- **400 Bad Request:** Empty `reason` feedback note.
- **401 Unauthorized:** Missing Bearer token.
- **403 Forbidden:** Caller is not an `Admin`.
- **404 Not Found:** `id` does not exist.
- **409 Conflict:** Course is not in `PendingApproval` state.

---

## 14. Administrator Analytics & Financial CSV Export

### 14.1 Executive Analytics Overview
- **Route:** `GET /api/admin/analytics/overview`
- **Access:** `[Authorize(Roles = "Admin")]`
- **When to Use:** When rendering the executive administrator dashboard to monitor platform financial health, revenue splits, user demographic distribution, course catalog lifecycle states, and top-performing courses.
- **Preconditions:** Caller must have a valid JWT with the `Admin` role.
- **Financial Architecture:**
  - Revenue calculations are derived from paid transactions (`PaymentStatus.Paid`).
  - Strict 80/20 revenue split: `PlatformCommissionRate = 0.20m`, `InstructorShareRate = 0.80m`.
  - Half-up midpoint rounding (`decimal.Round(..., 2, MidpointRounding.AwayFromZero)`).

#### Success Response (200 OK)
```json
{
  "totalGrossRevenue": 125400.00,
  "platformNetProfit": 25080.00,
  "totalInstructorPayouts": 100320.00,
  "platformCommissionRate": 0.20,
  "instructorShareRate": 0.80,
  "totalEnrollments": 1420,
  "totalPaidOrders": 890,
  "users": {
    "totalUsers": 1250,
    "studentsCount": 1180,
    "instructorsCount": 65,
    "adminsCount": 5
  },
  "courses": {
    "totalCourses": 48,
    "publishedCount": 38,
    "draftCount": 7,
    "pendingApprovalCount": 2,
    "archivedCount": 1
  },
  "topSellingCourses": [
    {
      "courseId": 10,
      "title": "Mastering ASP.NET Core 8 & Clean Architecture",
      "salesCount": 340,
      "totalRevenue": 40800.00
    },
    {
      "courseId": 14,
      "title": "Full-Stack React & TypeScript",
      "salesCount": 210,
      "totalRevenue": 25200.00
    }
  ]
}
```

#### Why it can fail
- **401 Unauthorized:** Missing or expired Bearer token.
- **403 Forbidden:** Caller does not have the `Admin` role.

---

### 14.2 Financial Accounting Transactions CSV Export
- **Route:** `GET /api/admin/exports/transactions.csv`
- **Access:** `[Authorize(Roles = "Admin")]`
- **Produces:** `text/csv` (UTF-8 encoded)
- **When to Use:** For exporting an official accounting ledger of all course purchase transactions to spreadsheet tools (Excel, Google Sheets, PowerBI) or external financial audit systems.
- **Preconditions:** Caller must have the `Admin` role.
- **Formatting Standards:** Strict RFC-4180 specification with commas, escaped quotes (`""`), invariant culture numbers, and UTC ISO-8601 timestamps.
- **Headers:**
  `OrderId,InvoiceNumber,DateUtc,StudentId,CourseId,CourseTitle,UnitPrice,DiscountAmount,FinalPrice,PlatformFee_20Pct,InstructorShare_80Pct,PaymentStatus`

#### Success Response (200 OK)
- **Content-Type:** `text/csv`
- **Content-Disposition:** `attachment; filename="transactions.csv"`
```csv
OrderId,InvoiceNumber,DateUtc,StudentId,CourseId,CourseTitle,UnitPrice,DiscountAmount,FinalPrice,PlatformFee_20Pct,InstructorShare_80Pct,PaymentStatus
501,INV-20261129-00501,2026-11-29T10:15:00Z,usr_student123,10,"Mastering ASP.NET Core 8 & Clean Architecture",150.00,30.00,120.00,24.00,96.00,Paid
502,INV-20261129-00502,2026-11-29T11:45:00Z,usr_student456,14,"Full-Stack React, Redux & Vite",100.00,0.00,100.00,20.00,80.00,Paid
```

#### Why it can fail
- **401 Unauthorized:** Missing or expired Bearer token.
- **403 Forbidden:** Caller does not have the `Admin` role.

---

## 15. Troubleshooting & Error Matrix

| Error Scenario | Root Cause | Solution |
| :--- | :--- | :--- |
| **401 Unauthorized on protected routes** | Missing Bearer token or token expired. | Send `Authorization: Bearer <token>` header or call `POST /api/auth/login` to obtain a fresh token. |
| **403 Forbidden on Admin routes** | Account role is not `"Admin"`. | Log in with an account having role `"Admin"`. |
| **403 Forbidden on Instructor routes** | Account has role `"Student"`. | Register or log in with an account having `"role": "Instructor"`. |
| **403 Forbidden on student learning routes** | Student has not enrolled in the course. | Complete checkout for the course first (`/api/checkout/create-session`). |
| **403 Forbidden on review submission** | Student is not enrolled in the course. | Must be actively enrolled in the course to leave a review. |
| **403 Forbidden on instructor reply** | Instructor is not the author of the course. | Only the course author can reply to student reviews. |
| **409 Conflict on course editing** | Course is in `PendingApproval` state. | Wait for Admin approval/rejection. Pending courses cannot be modified to prevent bait-and-switch. |
| **409 Conflict on course approval / rejection** | Course is not in `PendingApproval` state. | Only courses in `PendingApproval` can be approved or rejected. |
| **409 Conflict on review submission** | Student has already submitted a review for this course. | Each student can review a course only once. |
| **409 Conflict on quiz submission** | Course does not have 100% completion before certificate issuance. | Complete all lessons before certificate generation. |
| **409 Conflict on student enrollment** | Attempting to buy a course already owned. | Remove the already enrolled course ID from the checkout cart. |

---

*This document is automatically maintained and updated as new features and endpoints are implemented in the EduHub platform.*
