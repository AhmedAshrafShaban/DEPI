-- EduHub schema (generated from EF Core migrations). The app also creates this automatically on first run.
IF DB_ID(N'EduHubDb') IS NULL CREATE DATABASE [EduHubDb];
GO
USE [EduHubDb];
GO
IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetRoles] (
        [Id] nvarchar(450) NOT NULL,
        [Name] nvarchar(256) NULL,
        [NormalizedName] nvarchar(256) NULL,
        [ConcurrencyStamp] nvarchar(max) NULL,
        CONSTRAINT [PK_AspNetRoles] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetUsers] (
        [Id] nvarchar(450) NOT NULL,
        [FullName] nvarchar(150) NOT NULL,
        [Role] nvarchar(50) NOT NULL,
        [Bio] nvarchar(max) NULL,
        [CreatedAt] datetime2 NOT NULL DEFAULT (GETUTCDATE()),
        [UserName] nvarchar(256) NULL,
        [NormalizedUserName] nvarchar(256) NULL,
        [Email] nvarchar(256) NULL,
        [NormalizedEmail] nvarchar(256) NULL,
        [EmailConfirmed] bit NOT NULL,
        [PasswordHash] nvarchar(max) NULL,
        [SecurityStamp] nvarchar(max) NULL,
        [ConcurrencyStamp] nvarchar(max) NULL,
        [PhoneNumber] nvarchar(max) NULL,
        [PhoneNumberConfirmed] bit NOT NULL,
        [TwoFactorEnabled] bit NOT NULL,
        [LockoutEnd] datetimeoffset NULL,
        [LockoutEnabled] bit NOT NULL,
        [AccessFailedCount] int NOT NULL,
        CONSTRAINT [PK_AspNetUsers] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [Categories] (
        [CategoryId] int NOT NULL IDENTITY,
        [Name] nvarchar(100) NOT NULL,
        [Description] nvarchar(max) NULL,
        [ParentCategoryId] int NULL,
        CONSTRAINT [PK_Categories] PRIMARY KEY ([CategoryId]),
        CONSTRAINT [FK_Categories_Categories_ParentCategoryId] FOREIGN KEY ([ParentCategoryId]) REFERENCES [Categories] ([CategoryId])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [Coupons] (
        [CouponId] int NOT NULL IDENTITY,
        [Code] nvarchar(50) NOT NULL,
        [DiscountType] nvarchar(50) NOT NULL,
        [Value] decimal(18,2) NOT NULL,
        [ExpiresAt] datetime2 NULL,
        [MaxRedemptions] int NULL,
        [TimesRedeemed] int NOT NULL DEFAULT 0,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL DEFAULT (GETUTCDATE()),
        [RowVersion] rowversion NOT NULL,
        CONSTRAINT [PK_Coupons] PRIMARY KEY ([CouponId])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetRoleClaims] (
        [Id] int NOT NULL IDENTITY,
        [RoleId] nvarchar(450) NOT NULL,
        [ClaimType] nvarchar(max) NULL,
        [ClaimValue] nvarchar(max) NULL,
        CONSTRAINT [PK_AspNetRoleClaims] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_AspNetRoleClaims_AspNetRoles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [AspNetRoles] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetUserClaims] (
        [Id] int NOT NULL IDENTITY,
        [UserId] nvarchar(450) NOT NULL,
        [ClaimType] nvarchar(max) NULL,
        [ClaimValue] nvarchar(max) NULL,
        CONSTRAINT [PK_AspNetUserClaims] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_AspNetUserClaims_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetUserLogins] (
        [LoginProvider] nvarchar(450) NOT NULL,
        [ProviderKey] nvarchar(450) NOT NULL,
        [ProviderDisplayName] nvarchar(max) NULL,
        [UserId] nvarchar(450) NOT NULL,
        CONSTRAINT [PK_AspNetUserLogins] PRIMARY KEY ([LoginProvider], [ProviderKey]),
        CONSTRAINT [FK_AspNetUserLogins_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetUserRoles] (
        [UserId] nvarchar(450) NOT NULL,
        [RoleId] nvarchar(450) NOT NULL,
        CONSTRAINT [PK_AspNetUserRoles] PRIMARY KEY ([UserId], [RoleId]),
        CONSTRAINT [FK_AspNetUserRoles_AspNetRoles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [AspNetRoles] ([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_AspNetUserRoles_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetUserTokens] (
        [UserId] nvarchar(450) NOT NULL,
        [LoginProvider] nvarchar(450) NOT NULL,
        [Name] nvarchar(450) NOT NULL,
        [Value] nvarchar(max) NULL,
        CONSTRAINT [PK_AspNetUserTokens] PRIMARY KEY ([UserId], [LoginProvider], [Name]),
        CONSTRAINT [FK_AspNetUserTokens_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [Orders] (
        [OrderId] int NOT NULL IDENTITY,
        [StudentId] nvarchar(450) NOT NULL,
        [TotalAmount] decimal(18,2) NOT NULL,
        [StripeSessionId] nvarchar(200) NOT NULL,
        [PaymentStatus] nvarchar(50) NOT NULL,
        [CreatedAt] datetime2 NOT NULL DEFAULT (GETUTCDATE()),
        CONSTRAINT [PK_Orders] PRIMARY KEY ([OrderId]),
        CONSTRAINT [FK_Orders_AspNetUsers_StudentId] FOREIGN KEY ([StudentId]) REFERENCES [AspNetUsers] ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [Courses] (
        [CourseId] int NOT NULL IDENTITY,
        [Title] nvarchar(200) NOT NULL,
        [Description] nvarchar(max) NULL,
        [Price] decimal(18,2) NOT NULL,
        [Status] nvarchar(50) NOT NULL,
        [InstructorId] nvarchar(450) NOT NULL,
        [CategoryId] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL DEFAULT (GETUTCDATE()),
        CONSTRAINT [PK_Courses] PRIMARY KEY ([CourseId]),
        CONSTRAINT [FK_Courses_AspNetUsers_InstructorId] FOREIGN KEY ([InstructorId]) REFERENCES [AspNetUsers] ([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_Courses_Categories_CategoryId] FOREIGN KEY ([CategoryId]) REFERENCES [Categories] ([CategoryId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [Enrollments] (
        [EnrollmentId] int NOT NULL IDENTITY,
        [StudentId] nvarchar(450) NOT NULL,
        [CourseId] int NOT NULL,
        [ProgressPercentage] decimal(5,2) NOT NULL DEFAULT 0.0,
        [IsCompleted] bit NOT NULL DEFAULT CAST(0 AS bit),
        [EnrolledAt] datetime2 NOT NULL DEFAULT (GETUTCDATE()),
        CONSTRAINT [PK_Enrollments] PRIMARY KEY ([EnrollmentId]),
        CONSTRAINT [FK_Enrollments_AspNetUsers_StudentId] FOREIGN KEY ([StudentId]) REFERENCES [AspNetUsers] ([Id]),
        CONSTRAINT [FK_Enrollments_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([CourseId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [OrderDetails] (
        [DetailId] int NOT NULL IDENTITY,
        [OrderId] int NOT NULL,
        [CourseId] int NOT NULL,
        [UnitPrice] decimal(18,2) NOT NULL,
        [DiscountAmount] decimal(18,2) NOT NULL DEFAULT 0.0,
        CONSTRAINT [PK_OrderDetails] PRIMARY KEY ([DetailId]),
        CONSTRAINT [FK_OrderDetails_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([CourseId]),
        CONSTRAINT [FK_OrderDetails_Orders_OrderId] FOREIGN KEY ([OrderId]) REFERENCES [Orders] ([OrderId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [Sections] (
        [SectionId] int NOT NULL IDENTITY,
        [Title] nvarchar(200) NOT NULL,
        [DisplayOrder] int NOT NULL,
        [CourseId] int NOT NULL,
        CONSTRAINT [PK_Sections] PRIMARY KEY ([SectionId]),
        CONSTRAINT [FK_Sections_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([CourseId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [Certificates] (
        [CertificateId] int NOT NULL IDENTITY,
        [EnrollmentId] int NOT NULL,
        [CertificateGuid] uniqueidentifier NOT NULL,
        [VerificationHash] nvarchar(128) NOT NULL,
        [PdfBlobUrl] nvarchar(500) NOT NULL,
        [IssuedDate] datetime2 NOT NULL DEFAULT (GETUTCDATE()),
        CONSTRAINT [PK_Certificates] PRIMARY KEY ([CertificateId]),
        CONSTRAINT [FK_Certificates_Enrollments_EnrollmentId] FOREIGN KEY ([EnrollmentId]) REFERENCES [Enrollments] ([EnrollmentId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [Lessons] (
        [LessonId] int NOT NULL IDENTITY,
        [Title] nvarchar(200) NOT NULL,
        [VideoBlobUrl] nvarchar(500) NOT NULL,
        [DurationSeconds] int NOT NULL,
        [DisplayOrder] int NOT NULL,
        [SectionId] int NOT NULL,
        CONSTRAINT [PK_Lessons] PRIMARY KEY ([LessonId]),
        CONSTRAINT [FK_Lessons_Sections_SectionId] FOREIGN KEY ([SectionId]) REFERENCES [Sections] ([SectionId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [Quizzes] (
        [QuizId] int NOT NULL IDENTITY,
        [Title] nvarchar(200) NOT NULL,
        [PassingScorePercentage] int NOT NULL,
        [SectionId] int NOT NULL,
        CONSTRAINT [PK_Quizzes] PRIMARY KEY ([QuizId]),
        CONSTRAINT [FK_Quizzes_Sections_SectionId] FOREIGN KEY ([SectionId]) REFERENCES [Sections] ([SectionId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [LessonProgress] (
        [ProgressId] int NOT NULL IDENTITY,
        [EnrollmentId] int NOT NULL,
        [LessonId] int NOT NULL,
        [IsCompleted] bit NOT NULL DEFAULT CAST(0 AS bit),
        [CompletedAt] datetime2 NULL,
        CONSTRAINT [PK_LessonProgress] PRIMARY KEY ([ProgressId]),
        CONSTRAINT [FK_LessonProgress_Enrollments_EnrollmentId] FOREIGN KEY ([EnrollmentId]) REFERENCES [Enrollments] ([EnrollmentId]) ON DELETE CASCADE,
        CONSTRAINT [FK_LessonProgress_Lessons_LessonId] FOREIGN KEY ([LessonId]) REFERENCES [Lessons] ([LessonId])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [QuizQuestions] (
        [QuestionId] int NOT NULL IDENTITY,
        [QuizId] int NOT NULL,
        [Text] nvarchar(1000) NOT NULL,
        [QuestionType] nvarchar(50) NOT NULL,
        [Explanation] nvarchar(2000) NULL,
        [DisplayOrder] int NOT NULL,
        CONSTRAINT [PK_QuizQuestions] PRIMARY KEY ([QuestionId]),
        CONSTRAINT [FK_QuizQuestions_Quizzes_QuizId] FOREIGN KEY ([QuizId]) REFERENCES [Quizzes] ([QuizId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE TABLE [QuizOptions] (
        [OptionId] int NOT NULL IDENTITY,
        [QuestionId] int NOT NULL,
        [Text] nvarchar(500) NOT NULL,
        [IsCorrect] bit NOT NULL,
        [DisplayOrder] int NOT NULL,
        CONSTRAINT [PK_QuizOptions] PRIMARY KEY ([OptionId]),
        CONSTRAINT [FK_QuizOptions_QuizQuestions_QuestionId] FOREIGN KEY ([QuestionId]) REFERENCES [QuizQuestions] ([QuestionId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_AspNetRoleClaims_RoleId] ON [AspNetRoleClaims] ([RoleId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [RoleNameIndex] ON [AspNetRoles] ([NormalizedName]) WHERE [NormalizedName] IS NOT NULL');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_AspNetUserClaims_UserId] ON [AspNetUserClaims] ([UserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_AspNetUserLogins_UserId] ON [AspNetUserLogins] ([UserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_AspNetUserRoles_RoleId] ON [AspNetUserRoles] ([RoleId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [EmailIndex] ON [AspNetUsers] ([NormalizedEmail]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [UserNameIndex] ON [AspNetUsers] ([NormalizedUserName]) WHERE [NormalizedUserName] IS NOT NULL');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Categories_ParentCategoryId] ON [Categories] ([ParentCategoryId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [UX_Certificates_CertificateGuid] ON [Certificates] ([CertificateGuid]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [UX_Certificates_EnrollmentId] ON [Certificates] ([EnrollmentId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [UX_Coupons_Code] ON [Coupons] ([Code]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Courses_CategoryId] ON [Courses] ([CategoryId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Courses_InstructorId] ON [Courses] ([InstructorId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Enrollments_CourseId] ON [Enrollments] ([CourseId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Enrollments_StudentId] ON [Enrollments] ([StudentId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [UX_Enrollments_StudentId_CourseId] ON [Enrollments] ([StudentId], [CourseId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_LessonProgress_LessonId] ON [LessonProgress] ([LessonId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [UX_LessonProgress_EnrollmentId_LessonId] ON [LessonProgress] ([EnrollmentId], [LessonId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Lessons_SectionId] ON [Lessons] ([SectionId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_OrderDetails_CourseId] ON [OrderDetails] ([CourseId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_OrderDetails_OrderId] ON [OrderDetails] ([OrderId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Orders_StudentId] ON [Orders] ([StudentId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [UX_Orders_StripeSessionId] ON [Orders] ([StripeSessionId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_QuizOptions_QuestionId] ON [QuizOptions] ([QuestionId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_QuizQuestions_QuizId] ON [QuizQuestions] ([QuizId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Quizzes_SectionId] ON [Quizzes] ([SectionId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Sections_CourseId] ON [Sections] ([CourseId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261128215403_InitialCreate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261128215403_InitialCreate', N'8.0.11');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    ALTER TABLE [AspNetUsers] ADD [AvatarUrl] nvarchar(500) NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE TABLE [DiscussionThreads] (
        [ThreadId] int NOT NULL IDENTITY,
        [LessonId] int NOT NULL,
        [UserId] nvarchar(450) NOT NULL,
        [Title] nvarchar(200) NOT NULL,
        [QuestionBody] nvarchar(4000) NOT NULL,
        [IsResolved] bit NOT NULL DEFAULT CAST(0 AS bit),
        [CreatedAt] datetime2 NOT NULL DEFAULT (GETUTCDATE()),
        CONSTRAINT [PK_DiscussionThreads] PRIMARY KEY ([ThreadId]),
        CONSTRAINT [FK_DiscussionThreads_Lessons_LessonId] FOREIGN KEY ([LessonId]) REFERENCES [Lessons] ([LessonId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE TABLE [LessonAttachments] (
        [AttachmentId] int NOT NULL IDENTITY,
        [LessonId] int NOT NULL,
        [FileName] nvarchar(260) NOT NULL,
        [BlobUrl] nvarchar(1000) NOT NULL,
        [FileSizeBytes] bigint NOT NULL,
        [ContentType] nvarchar(150) NOT NULL,
        [UploadedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_LessonAttachments] PRIMARY KEY ([AttachmentId]),
        CONSTRAINT [FK_LessonAttachments_Lessons_LessonId] FOREIGN KEY ([LessonId]) REFERENCES [Lessons] ([LessonId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE TABLE [LessonBookmarks] (
        [BookmarkId] int NOT NULL IDENTITY,
        [EnrollmentId] int NOT NULL,
        [LessonId] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL DEFAULT (GETUTCDATE()),
        CONSTRAINT [PK_LessonBookmarks] PRIMARY KEY ([BookmarkId]),
        CONSTRAINT [FK_LessonBookmarks_Enrollments_EnrollmentId] FOREIGN KEY ([EnrollmentId]) REFERENCES [Enrollments] ([EnrollmentId]) ON DELETE CASCADE,
        CONSTRAINT [FK_LessonBookmarks_Lessons_LessonId] FOREIGN KEY ([LessonId]) REFERENCES [Lessons] ([LessonId])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE TABLE [LessonNotes] (
        [NoteId] int NOT NULL IDENTITY,
        [EnrollmentId] int NOT NULL,
        [LessonId] int NOT NULL,
        [VideoTimestampSeconds] int NOT NULL,
        [TextContent] nvarchar(4000) NOT NULL,
        [CreatedAt] datetime2 NOT NULL DEFAULT (GETUTCDATE()),
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_LessonNotes] PRIMARY KEY ([NoteId]),
        CONSTRAINT [FK_LessonNotes_Enrollments_EnrollmentId] FOREIGN KEY ([EnrollmentId]) REFERENCES [Enrollments] ([EnrollmentId]) ON DELETE CASCADE,
        CONSTRAINT [FK_LessonNotes_Lessons_LessonId] FOREIGN KEY ([LessonId]) REFERENCES [Lessons] ([LessonId])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE TABLE [Reviews] (
        [ReviewId] int NOT NULL IDENTITY,
        [CourseId] int NOT NULL,
        [StudentId] nvarchar(450) NOT NULL,
        [Rating] int NOT NULL,
        [Comment] nvarchar(2000) NOT NULL,
        [CreatedAt] datetime2 NOT NULL DEFAULT (GETUTCDATE()),
        [InstructorReply] nvarchar(2000) NULL,
        [InstructorRepliedAt] datetime2 NULL,
        CONSTRAINT [PK_Reviews] PRIMARY KEY ([ReviewId]),
        CONSTRAINT [FK_Reviews_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([CourseId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE TABLE [DiscussionReplies] (
        [ReplyId] int NOT NULL IDENTITY,
        [ThreadId] int NOT NULL,
        [UserId] nvarchar(450) NOT NULL,
        [ReplyBody] nvarchar(4000) NOT NULL,
        [IsInstructorResponse] bit NOT NULL DEFAULT CAST(0 AS bit),
        [CreatedAt] datetime2 NOT NULL DEFAULT (GETUTCDATE()),
        CONSTRAINT [PK_DiscussionReplies] PRIMARY KEY ([ReplyId]),
        CONSTRAINT [FK_DiscussionReplies_DiscussionThreads_ThreadId] FOREIGN KEY ([ThreadId]) REFERENCES [DiscussionThreads] ([ThreadId]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE INDEX [IX_DiscussionReplies_ThreadId] ON [DiscussionReplies] ([ThreadId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE INDEX [IX_DiscussionThreads_LessonId] ON [DiscussionThreads] ([LessonId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE INDEX [IX_LessonAttachments_LessonId] ON [LessonAttachments] ([LessonId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE INDEX [IX_LessonBookmarks_LessonId] ON [LessonBookmarks] ([LessonId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE UNIQUE INDEX [UX_LessonBookmarks_EnrollmentId_LessonId] ON [LessonBookmarks] ([EnrollmentId], [LessonId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE INDEX [IX_LessonNotes_EnrollmentId_LessonId] ON [LessonNotes] ([EnrollmentId], [LessonId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE INDEX [IX_LessonNotes_LessonId] ON [LessonNotes] ([LessonId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    CREATE UNIQUE INDEX [UX_Reviews_CourseId_StudentId] ON [Reviews] ([CourseId], [StudentId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261202211830_AddReviewsLearningAttachmentsAndAvatar'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261202211830_AddReviewsLearningAttachmentsAndAvatar', N'8.0.11');
END;
GO

COMMIT;
GO

