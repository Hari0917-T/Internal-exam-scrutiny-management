# System Architecture Diagrams

## 1. Overall System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│                                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │   HOD    │  │   Exam   │  │  Module  │  │Scrutinizer│      │
│  │Dashboard │  │   Coord  │  │   Coord  │  │& Faculty  │      │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬──────┘      │
│       │             │              │              │             │
│       └─────────────┴──────────────┴──────────────┘             │
│                          │                                      │
│                     React Router                                │
│                          │                                      │
└──────────────────────────┼──────────────────────────────────────┘
                           │ HTTPS / REST API
┌──────────────────────────┼──────────────────────────────────────┐
│                    API GATEWAY LAYER                            │
│                          │                                      │
│              ASP.NET Core Web API                               │
│                          │                                      │
│  ┌───────────┬──────────┼──────────┬──────────┬──────────┐    │
│  │           │          │          │          │          │    │
│  ▼           ▼          ▼          ▼          ▼          ▼    │
│ Auth    Modules  QuestionPapers Scrutiny  Notif   Dashboard   │
│ Ctrl      Ctrl        Ctrl        Ctrl     Ctrl      Ctrl     │
│  │           │          │          │          │          │    │
└──┼───────────┼──────────┼──────────┼──────────┼──────────┼────┘
   │           │          │          │          │          │
┌──┼───────────┼──────────┼──────────┼──────────┼──────────┼────┐
│  │           │          │          │          │          │    │
│  └───────────┴──────────┴──────────┴──────────┴──────────┘    │
│                     SERVICE LAYER                              │
│  ┌─────────┐ ┌─────────┐ ┌──────────┐ ┌──────────────┐       │
│  │  Auth   │ │  Email  │ │   SMS    │ │     File     │       │
│  │ Service │ │ Service │ │ Service  │ │   Storage    │       │
│  └─────────┘ └─────────┘ └──────────┘ └──────────────┘       │
└───────────────────────────┬────────────────────────────────────┘
                            │
┌───────────────────────────┼────────────────────────────────────┐
│                    DATA ACCESS LAYER                            │
│                           │                                     │
│                  Entity Framework Core                          │
│                           │                                     │
│  ┌────────────┬───────────┼───────────┬──────────────┐         │
│  │            │           │           │              │         │
│  ▼            ▼           ▼           ▼              ▼         │
│ Users    Modules   QuestionPapers Scrutiny   Notifications     │
│  Repo      Repo         Repo        Repo          Repo         │
└───────────────────────────┼────────────────────────────────────┘
                            │
┌───────────────────────────┼────────────────────────────────────┐
│                      DATABASE LAYER                             │
│                           │                                     │
│                      MySQL 8.0                                  │
│  ┌────────────────────────┴─────────────────────────┐          │
│  │                                                   │          │
│  │  Users • Modules • QuestionPapers                │          │
│  │  ScrutinyReports • ScrutinyIssues                │          │
│  │  Notifications • ActivityLogs                    │          │
│  │                                                   │          │
│  └───────────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                   EXTERNAL SERVICES                              │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   SendGrid   │  │    Twilio    │  │  Azure Blob  │          │
│  │  (Email)     │  │    (SMS)     │  │  (Storage)   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

## 2. User Role Hierarchy

```
                    ┌─────────────┐
                    │     HOD     │
                    │  (Admin)    │
                    └──────┬──────┘
                           │ Creates & Assigns
                ┌──────────┴───────────┐
                │                      │
        ┌───────▼───────┐      ┌──────▼──────┐
        │     Exam      │      │   Module    │
        │  Coordinator  │      │ Coordinator │
        └───────┬───────┘      └──────┬──────┘
                │                      │
                │ Opens Exams          │ Assigns
                │ Approves             │
                │                      │
        ┌───────▼───────┐      ┌──────▼──────┐
        │    Faculty    │      │ Scrutinizer │
        │   (Normal)    │      │             │
        └───────┬───────┘      └──────┬──────┘
                │                      │
                │ Uploads              │ Reviews
                └──────────┬───────────┘
                           │
                   Question Papers
```

## 3. Workflow State Machine

```
                    ┌──────────────────┐
            ┌───────│  NOT_SUBMITTED   │
            │       └──────────────────┘
            │                │
            │                │ Faculty uploads PDF
            │                ▼
            │       ┌──────────────────┐
            │       │    SUBMITTED     │
            │       └──────────────────┘
            │                │
            │                │ Module Coord assigns Scrutinizer
            │                ▼
            │       ┌──────────────────┐
            │       │  UNDER_SCRUTINY  │
            │       └──────────────────┘
            │                │
            │                │ Scrutinizer submits report
            │                │
            │       ┌────────┴─────────┐
            │       │                  │
            │       ▼                  ▼
     ┌──────▼──────────────┐  ┌───────────────────┐
     │ CORRECTION_REQUIRED │  │     APPROVED      │
     └──────────────────────┘  └─────────┬─────────┘
            │                            │
            │ Faculty uploads            │ Exam Coord
            │ corrected PDF              │ sends to print
            ▼                            ▼
     ┌──────────────────────┐  ┌───────────────────┐
     │ CORRECTED_SUBMITTED  │  │ SENT_FOR_PRINTING │
     └──────────┬───────────┘  └───────────────────┘
                │                        ▲
                │ Re-scrutiny            │
                └────────────────────────┘
```

## 4. Database Entity Relationships

```
┌─────────────────┐
│     Users       │
│─────────────────│
│ PK UserId       │◄─────┐
│    Name         │      │
│    Email        │      │
│    Role         │      │
│    Department   │      │
└────────┬────────┘      │
         │               │
         │ Creates       │
         ▼               │
┌─────────────────┐      │
│    Modules      │      │
│─────────────────│      │
│ PK ModuleId     │      │
│    Code         │      │
│    Name         │      │
│ FK ModCoordId   │──────┤
│ FK ExamCoordId  │──────┤
│ FK CreatedBy    │──────┘
└────────┬────────┘
         │
         │ Has
         ▼
┌─────────────────┐      ┌─────────────────┐
│ QuestionPapers  │      │ ScrutinyReports │
│─────────────────│      │─────────────────│
│ PK PaperId      │      │ PK ReportId     │
│ FK ModuleId     │──┐   │ FK PaperId      │
│ FK FacultyId    │──┤   │ FK ScrutinizerId│
│ FK ScrutinizerId│──┤   │    Rating       │
│    Status       │  │   │    Decision     │
│    PdfPath      │  │   └────────┬────────┘
└─────────────────┘  │            │
                     │            │ Contains
                     │            ▼
                     │   ┌─────────────────┐
                     │   │ ScrutinyIssues  │
                     │   │─────────────────│
                     │   │ PK IssueId      │
                     │   │ FK ReportId     │
                     │   │    Category     │
                     │   │    Severity     │
                     │   │    Description  │
                     │   └─────────────────┘
                     │
                     └─► ┌─────────────────┐
                         │  Notifications  │
                         │─────────────────│
                         │ PK NotifId      │
                         │ FK UserId       │
                         │    Title        │
                         │    Message      │
                         │    Type         │
                         │    IsRead       │
                         └─────────────────┘
```

## 5. Authentication Flow

```
┌──────────┐                                    ┌──────────┐
│  Client  │                                    │  Server  │
└────┬─────┘                                    └────┬─────┘
     │                                               │
     │ 1. POST /api/auth/login                      │
     │    { email, password, role }                 │
     ├──────────────────────────────────────────────►
     │                                               │
     │                            2. Validate        │
     │                               credentials     │
     │                                               │
     │                            3. Generate JWT    │
     │                               token with:     │
     │                               - UserId        │
     │                               - Role          │
     │                               - Email         │
     │                               - Expires: 24h  │
     │                                               │
     │ 4. Return { token, user }                    │
     ◄───────────────────────────────────────────────┤
     │                                               │
     │ 5. Store token in localStorage                │
     │                                               │
     │ 6. Include in all requests:                  │
     │    Authorization: Bearer {token}             │
     ├──────────────────────────────────────────────►
     │                                               │
     │                            7. Verify token    │
     │                               Extract claims  │
     │                               Check role      │
     │                                               │
     │ 8. Return data if authorized                 │
     ◄───────────────────────────────────────────────┤
     │                                               │
```

## 6. Scrutiny Workflow Sequence

```
Faculty          Module Coord      Scrutinizer       Exam Coord
   │                   │                 │                │
   │ 1. Upload PDF     │                 │                │
   ├──────────────────►│                 │                │
   │                   │                 │                │
   │                   │ 2. Assign       │                │
   │                   ├────────────────►│                │
   │                   │                 │                │
   │                   │   3. Notify     │                │
   │                   ├─────────────────┤                │
   │                   │                 │                │
   │                   │         4. Review (Anonymous)    │
   │                   │                 │                │
   │                   │ 5. Submit Report│                │
   │                   ◄─────────────────┤                │
   │                   │                 │                │
   │                   │ 6. Sign Report  │                │
   │                   │                 │                │
   │ 7. Send Report    │                 │                │
   ◄───────────────────┤                 │                │
   │                   │                 │                │
   │ 8. Upload         │                 │                │
   │    Corrected      │                 │                │
   ├──────────────────►│                 │                │
   │                   │                 │                │
   │                   │ 9. Forward to Exam Coord         │
   │                   ├──────────────────────────────────►
   │                   │                 │                │
   │                   │                 │  10. Approve   │
   │                   │                 │                │
   │ 11. Notify All Stakeholders                          │
   ◄──────────────────┬─────────────────┴────────────────┤
   │                  │                                   │
```

## 7. Notification System Flow

```
┌────────────────────────────────────────────────────────────┐
│                    TRIGGER EVENT                           │
│  (Paper Submitted, Assigned, Approved, etc.)               │
└───────────────────────┬────────────────────────────────────┘
                        │
                        ▼
┌────────────────────────────────────────────────────────────┐
│               Notification Service                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  1. Determine recipients based on event              │  │
│  │  2. Get user notification preferences                │  │
│  │  3. Format notification message                      │  │
│  └──────────────────────────────────────────────────────┘  │
└───────────────────┬───────────────┬────────────────────────┘
                    │               │
        ┌───────────┴────┐     ┌────┴─────────┐
        │                │     │              │
        ▼                ▼     ▼              ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   In-App     │  │    Email     │  │     SMS      │
│ Notification │  │   Service    │  │   Service    │
│              │  │              │  │              │
│  - Store in  │  │  - SendGrid  │  │  - Twilio    │
│    Database  │  │  - AWS SES   │  │              │
│  - Show in   │  │              │  │              │
│    UI        │  │              │  │              │
└──────────────┘  └──────────────┘  └──────────────┘
        │                │              │
        └────────────────┴──────────────┘
                         │
                         ▼
                 ┌──────────────┐
                 │     User     │
                 │   Receives   │
                 │ Notification │
                 └──────────────┘
```

## 8. File Upload Process

```
┌─────────────────────────────────────────────────────────────┐
│                      Faculty User                            │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ 1. Select PDF file
                        ▼
        ┌───────────────────────────────┐
        │   Frontend Validation         │
        │  - Check file type (.pdf)     │
        │  - Check file size (< 10MB)   │
        └───────────────┬───────────────┘
                        │
                        │ 2. Upload via API
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend API                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  3. Validate:                                          │ │
│  │     - User authentication                              │ │
│  │     - User authorization (is faculty)                  │ │
│  │     - File integrity                                   │ │
│  └────────────────────────────────────────────────────────┘ │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ 4. Generate unique filename
                        ▼
        ┌───────────────────────────────┐
        │   Cloud Storage Service       │
        │   (Azure Blob / AWS S3)       │
        │                               │
        │  - Store PDF file             │
        │  - Generate secure URL        │
        └───────────────┬───────────────┘
                        │
                        │ 5. Return file path
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    Database                                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  6. Update QuestionPapers table:                       │ │
│  │     - PdfFilePath                                      │ │
│  │     - Status = 'SUBMITTED'                             │ │
│  │     - SubmittedAt = NOW()                              │ │
│  └────────────────────────────────────────────────────────┘ │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ 7. Trigger notification
                        ▼
        ┌───────────────────────────────┐
        │   Notification Service        │
        │   - Notify Module Coordinator │
        │   - Create activity log       │
        └───────────────────────────────┘
```

## 9. Component Architecture (Frontend)

```
                    App.tsx (Root)
                         │
                    RouterProvider
                         │
        ┌────────────────┼────────────────┐
        │                │                │
   LoginPage      DashboardLayout    NotFound
                         │
        ┌────────────────┼────────────────────────┐
        │                │                        │
    Navbar         Sidebar Nav              Main Content
   (Notif)         (Role Menu)                   │
                                    ┌─────────────┴──────────────┐
                                    │                            │
                            Role-Based Pages              Components
                                    │                            │
         ┌──────────────────────────┼──────────────┐            │
         │           │              │       │      │            │
    HODDashboard  ExamCoord  ModuleCoord  Scrut  Faculty       │
         │           │              │       │      │            │
         └───────────┴──────────────┴───────┴──────┘            │
                          │                                     │
         ┌────────────────┴──────────────────┐                 │
         │                                   │                 │
    Statistics Cards                  Data Tables              │
    Pending Tasks                     Forms                    │
    Recent Activities                 Dialogs                  │
                                                                │
                                      ┌─────────────────────────┘
                                      │
                        ┌─────────────┴──────────────┐
                        │                            │
                   UI Components              Custom Components
                   (Shadcn)                   (StatsCard, etc.)
                        │                            │
              ┌─────────┴───────────┐               │
              │                     │               │
           Card, Button,      Badge, Dialog,   Layout, Stats
           Input, Table       Select, etc.     Timeline, etc.
```

## 10. Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         PRODUCTION                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────┐         ┌─────────────────────┐      │
│  │   CDN (CloudFlare)  │         │   DNS Provider      │      │
│  │   - Static Assets   │         │   - Domain Routing  │      │
│  │   - Image Cache     │         └─────────────────────┘      │
│  └──────────┬──────────┘                                       │
│             │                                                  │
│  ┌──────────▼────────────────────────────────────────┐        │
│  │          Load Balancer (AWS ALB / Azure)          │        │
│  └──────────┬────────────────────────────────────────┘        │
│             │                                                  │
│     ┌───────┴────────┐                                        │
│     │                │                                        │
│  ┌──▼──────────┐  ┌──▼──────────┐                            │
│  │  Frontend   │  │   Backend   │                            │
│  │  (Vercel/   │  │   (Azure    │                            │
│  │  Netlify)   │  │   App Svc)  │                            │
│  │             │  │             │                            │
│  │  - React    │  │  - ASP.NET  │                            │
│  │  - Static   │  │  - Web API  │                            │
│  └─────────────┘  └──────┬──────┘                            │
│                           │                                    │
│                  ┌────────┴────────┐                          │
│                  │                 │                          │
│         ┌────────▼─────┐  ┌────────▼─────────┐               │
│         │   Database   │  │  Blob Storage    │               │
│         │   (MySQL)    │  │  (Azure/AWS S3)  │               │
│         │              │  │                  │               │
│         │  - Primary   │  │  - PDF Files     │               │
│         │  - Replica   │  │  - Backups       │               │
│         └──────────────┘  └──────────────────┘               │
│                                                                │
│  ┌────────────────────────────────────────────────────────┐  │
│  │           External Services                            │  │
│  │  - SendGrid (Email)   - Twilio (SMS)                   │  │
│  │  - Auth0 (Optional)   - Application Insights           │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Legend

```
┌────┐
│    │  = Component / Service / Layer
└────┘

  │    = Connection / Flow
  ▼

  ├──► = One-to-Many Relationship

  ◄──► = Bidirectional Communication

  PK   = Primary Key
  FK   = Foreign Key
```

---

*Use these diagrams in your presentation to explain system architecture visually!*
