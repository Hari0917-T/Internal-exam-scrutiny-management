# Internal Examination Scrutiny System - Technical Documentation

## 🎓 System Overview

The Internal Examination Scrutiny System is a comprehensive web application designed to streamline the process of question paper submission, scrutiny, and approval in academic institutions. The system implements role-based access control with five distinct user roles, each with specific responsibilities and workflows.

---

## 🏗️ System Architecture

### Frontend Architecture (Current Implementation - React)
```
src/
├── app/
│   ├── components/
│   │   ├── DashboardLayout.tsx      # Main layout wrapper for all dashboards
│   │   ├── StatsCard.tsx            # Reusable statistics card component
│   │   └── ui/                      # Shadcn UI components library
│   ├── pages/
│   │   ├── LoginPage.tsx            # Authentication entry point
│   │   ├── HODDashboard.tsx         # HOD role dashboard
│   │   ├── ExamCoordinatorDashboard.tsx
│   │   ├── ModuleCoordinatorDashboard.tsx
│   │   ├── ScrutinizerDashboard.tsx
│   │   ├── FacultyDashboard.tsx     # Normal Faculty dashboard
│   │   └── NotFound.tsx             # 404 error page
│   ├── data/
│   │   └── mockData.ts              # Mock data and type definitions
│   ├── routes.tsx                   # React Router configuration
│   └── App.tsx                      # Application root
└── styles/
    ├── index.css                    # Global styles
    ├── theme.css                    # Theme variables
    └── tailwind.css                 # Tailwind directives
```

### Proposed Backend Architecture (.NET Core Web API)
```
BackendAPI/
├── Controllers/
│   ├── AuthController.cs           # Authentication & authorization
│   ├── UsersController.cs          # User management
│   ├── ModulesController.cs        # Module CRUD operations
│   ├── QuestionPapersController.cs # Question paper management
│   ├── ScrutinyController.cs       # Scrutiny report handling
│   └── NotificationsController.cs  # Notification system
├── Models/
│   ├── User.cs
│   ├── Module.cs
│   ├── QuestionPaper.cs
│   ├── ScrutinyReport.cs
│   └── Notification.cs
├── Services/
│   ├── IAuthService.cs
│   ├── IEmailService.cs
│   ├── ISMSService.cs
│   ├── IFileStorageService.cs
│   └── IWorkflowService.cs
├── Data/
│   ├── ApplicationDbContext.cs     # EF Core DbContext
│   └── Repositories/               # Repository pattern implementation
├── Middleware/
│   ├── AuthenticationMiddleware.cs
│   └── ExceptionHandlingMiddleware.cs
└── Program.cs                       # Application startup
```

---

## 🗄️ Database Schema (MySQL)

### Users Table
```sql
CREATE TABLE Users (
    UserId VARCHAR(36) PRIMARY KEY,
    Name VARCHAR(255) NOT NULL,
    Email VARCHAR(255) UNIQUE NOT NULL,
    PasswordHash VARCHAR(512) NOT NULL,
    Role ENUM('HOD', 'EXAM_COORDINATOR', 'MODULE_COORDINATOR', 'SCRUTINIZER', 'FACULTY') NOT NULL,
    Department VARCHAR(255) NOT NULL,
    PhoneNumber VARCHAR(20),
    IsActive BOOLEAN DEFAULT TRUE,
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_role (Role),
    INDEX idx_email (Email)
);
```

### Modules Table
```sql
CREATE TABLE Modules (
    ModuleId VARCHAR(36) PRIMARY KEY,
    ModuleCode VARCHAR(20) UNIQUE NOT NULL,
    ModuleName VARCHAR(255) NOT NULL,
    Semester INT NOT NULL,
    AcademicYear INT NOT NULL,
    Credits INT NOT NULL,
    ModuleCoordinatorId VARCHAR(36),
    ExamCoordinatorId VARCHAR(36),
    CreatedBy VARCHAR(36) NOT NULL,
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (ModuleCoordinatorId) REFERENCES Users(UserId),
    FOREIGN KEY (ExamCoordinatorId) REFERENCES Users(UserId),
    FOREIGN KEY (CreatedBy) REFERENCES Users(UserId),
    INDEX idx_semester (Semester, AcademicYear),
    INDEX idx_module_code (ModuleCode)
);
```

### QuestionPapers Table
```sql
CREATE TABLE QuestionPapers (
    PaperId VARCHAR(36) PRIMARY KEY,
    ModuleId VARCHAR(36) NOT NULL,
    FacultyId VARCHAR(36) NOT NULL,
    ScrutinizerId VARCHAR(36),
    ExamDate DATE NOT NULL,
    Status ENUM(
        'NOT_SUBMITTED',
        'SUBMITTED',
        'UNDER_SCRUTINY',
        'CORRECTION_REQUIRED',
        'CORRECTED_SUBMITTED',
        'APPROVED',
        'SENT_FOR_PRINTING'
    ) DEFAULT 'NOT_SUBMITTED',
    Version INT DEFAULT 1,
    PdfFilePath VARCHAR(512),
    SubmittedAt DATETIME,
    ApprovedAt DATETIME,
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (ModuleId) REFERENCES Modules(ModuleId),
    FOREIGN KEY (FacultyId) REFERENCES Users(UserId),
    FOREIGN KEY (ScrutinizerId) REFERENCES Users(UserId),
    INDEX idx_status (Status),
    INDEX idx_faculty (FacultyId),
    INDEX idx_scrutinizer (ScrutinizerId)
);
```

### ScrutinyReports Table
```sql
CREATE TABLE ScrutinyReports (
    ReportId VARCHAR(36) PRIMARY KEY,
    PaperId VARCHAR(36) NOT NULL,
    ScrutinizerId VARCHAR(36) NOT NULL,
    OverallRating INT CHECK (OverallRating BETWEEN 1 AND 10),
    Recommendations TEXT,
    Decision ENUM('APPROVED', 'CORRECTIONS_REQUIRED') NOT NULL,
    SubmittedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    SignedByModuleCoordinator BOOLEAN DEFAULT FALSE,
    SignedAt DATETIME,
    FOREIGN KEY (PaperId) REFERENCES QuestionPapers(PaperId),
    FOREIGN KEY (ScrutinizerId) REFERENCES Users(UserId),
    INDEX idx_paper (PaperId)
);
```

### ScrutinyIssues Table
```sql
CREATE TABLE ScrutinyIssues (
    IssueId VARCHAR(36) PRIMARY KEY,
    ReportId VARCHAR(36) NOT NULL,
    Category VARCHAR(100) NOT NULL,
    Severity ENUM('HIGH', 'MEDIUM', 'LOW') NOT NULL,
    Description TEXT NOT NULL,
    FOREIGN KEY (ReportId) REFERENCES ScrutinyReports(ReportId) ON DELETE CASCADE,
    INDEX idx_report (ReportId)
);
```

### Notifications Table
```sql
CREATE TABLE Notifications (
    NotificationId VARCHAR(36) PRIMARY KEY,
    UserId VARCHAR(36) NOT NULL,
    Title VARCHAR(255) NOT NULL,
    Message TEXT NOT NULL,
    Type ENUM('INFO', 'WARNING', 'SUCCESS', 'ERROR') DEFAULT 'INFO',
    IsRead BOOLEAN DEFAULT FALSE,
    RelatedEntityType VARCHAR(50),
    RelatedEntityId VARCHAR(36),
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (UserId) REFERENCES Users(UserId),
    INDEX idx_user_read (UserId, IsRead),
    INDEX idx_created (CreatedAt)
);
```

### ActivityLogs Table
```sql
CREATE TABLE ActivityLogs (
    LogId VARCHAR(36) PRIMARY KEY,
    UserId VARCHAR(36) NOT NULL,
    Action VARCHAR(255) NOT NULL,
    Description TEXT,
    EntityType VARCHAR(50),
    EntityId VARCHAR(36),
    Timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    IpAddress VARCHAR(45),
    FOREIGN KEY (UserId) REFERENCES Users(UserId),
    INDEX idx_user_timestamp (UserId, Timestamp),
    INDEX idx_entity (EntityType, EntityId)
);
```

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/login              # User login
POST   /api/auth/logout             # User logout
POST   /api/auth/refresh-token      # Refresh JWT token
POST   /api/auth/change-password    # Change user password
```

### Users
```
GET    /api/users                   # Get all users (HOD only)
GET    /api/users/{id}              # Get user by ID
POST   /api/users                   # Create new user (HOD only)
PUT    /api/users/{id}              # Update user
DELETE /api/users/{id}              # Delete user (HOD only)
GET    /api/users/role/{role}       # Get users by role
```

### Modules
```
GET    /api/modules                 # Get all modules
GET    /api/modules/{id}            # Get module by ID
POST   /api/modules                 # Create module (HOD only)
PUT    /api/modules/{id}            # Update module (HOD only)
DELETE /api/modules/{id}            # Delete module (HOD only)
GET    /api/modules/coordinator/{coordinatorId}  # Get modules by coordinator
POST   /api/modules/{id}/assign-coordinator      # Assign coordinators
```

### Question Papers
```
GET    /api/question-papers         # Get all question papers
GET    /api/question-papers/{id}    # Get question paper by ID
POST   /api/question-papers         # Create question paper assignment
PUT    /api/question-papers/{id}    # Update question paper
DELETE /api/question-papers/{id}    # Delete question paper
POST   /api/question-papers/{id}/upload         # Upload PDF
POST   /api/question-papers/{id}/reupload       # Re-upload corrected PDF
GET    /api/question-papers/faculty/{facultyId} # Get papers by faculty
GET    /api/question-papers/status/{status}     # Get papers by status
PATCH  /api/question-papers/{id}/status         # Update status
PATCH  /api/question-papers/{id}/approve        # Approve paper
PATCH  /api/question-papers/{id}/send-printing  # Send for printing
```

### Scrutiny
```
GET    /api/scrutiny/reports        # Get all scrutiny reports
GET    /api/scrutiny/reports/{id}   # Get report by ID
POST   /api/scrutiny/reports        # Create scrutiny report
PUT    /api/scrutiny/reports/{id}   # Update report
GET    /api/scrutiny/reports/scrutinizer/{scrutinizerId}  # Get reports by scrutinizer
POST   /api/scrutiny/reports/{id}/sign                    # Module coordinator signs report
POST   /api/scrutiny/assign         # Assign scrutinizer to paper
GET    /api/scrutiny/papers/anonymous/{paperId}           # Get anonymous paper for scrutiny
```

### Notifications
```
GET    /api/notifications           # Get user notifications
GET    /api/notifications/{id}      # Get notification by ID
POST   /api/notifications           # Create notification (system)
PATCH  /api/notifications/{id}/read # Mark as read
DELETE /api/notifications/{id}      # Delete notification
GET    /api/notifications/unread    # Get unread count
```

### Dashboard & Statistics
```
GET    /api/dashboard/hod           # HOD dashboard stats
GET    /api/dashboard/exam-coordinator      # Exam coordinator stats
GET    /api/dashboard/module-coordinator    # Module coordinator stats
GET    /api/dashboard/scrutinizer           # Scrutinizer stats
GET    /api/dashboard/faculty               # Faculty stats
```

---

## 🔐 Authentication & Authorization Flow

### JWT Token-Based Authentication
```
1. User Login:
   - POST /api/auth/login with credentials
   - Server validates credentials
   - Server generates JWT token with user role claims
   - Client stores token in localStorage/sessionStorage

2. Authenticated Requests:
   - Client includes token in Authorization header
   - Format: "Bearer {token}"
   - Server validates token and extracts user claims
   - Server checks role-based permissions

3. Role-Based Access Control (RBAC):
   - HOD: Full system access
   - EXAM_COORDINATOR: Workflow management, approvals
   - MODULE_COORDINATOR: Scrutinizer assignment, report management
   - SCRUTINIZER: View assigned papers, submit reports
   - FACULTY: Upload papers, view own submissions
```

### Authorization Matrix
```
Resource                  | HOD | EXAM_COORD | MODULE_COORD | SCRUTINIZER | FACULTY
--------------------------+-----+------------+--------------+-------------+--------
Create Modules            |  ✓  |     ✗      |      ✗       |      ✗      |   ✗
Assign Coordinators       |  ✓  |     ✗      |      ✗       |      ✗      |   ✗
Open Examinations         |  ✗  |     ✓      |      ✗       |      ✗      |   ✗
Approve Papers            |  ✗  |     ✓      |      ✗       |      ✗      |   ✗
Send for Printing         |  ✗  |     ✓      |      ✗       |      ✗      |   ✗
Assign Scrutinizers       |  ✗  |     ✗      |      ✓       |      ✗      |   ✗
Sign Reports              |  ✗  |     ✗      |      ✓       |      ✗      |   ✗
Submit Scrutiny Reports   |  ✗  |     ✗      |      ✗       |      ✓      |   ✗
Upload Question Papers    |  ✗  |     ✗      |      ✗       |      ✗      |   ✓
View Own Submissions      |  ✗  |     ✗      |      ✗       |      ✗      |   ✓
```

---

## 📊 Workflow Status Transitions

```
NOT_SUBMITTED
    ↓ (Faculty uploads PDF)
SUBMITTED
    ↓ (Module Coordinator assigns Scrutinizer)
UNDER_SCRUTINY
    ↓ (Scrutinizer submits report)
    ├─→ APPROVED (if no issues)
    │      ↓ (Exam Coordinator approves)
    │   SENT_FOR_PRINTING
    │
    └─→ CORRECTION_REQUIRED (if issues found)
           ↓ (Faculty uploads corrected PDF)
        CORRECTED_SUBMITTED
           ↓ (Re-scrutiny or direct approval)
        APPROVED
           ↓
        SENT_FOR_PRINTING
```

---

## 📧 Notification Logic

### Email Notifications
```csharp
// Service Interface
public interface INotificationService
{
    Task SendEmailAsync(string toEmail, string subject, string body);
    Task SendSMSAsync(string phoneNumber, string message);
    Task CreateInAppNotificationAsync(NotificationDto notification);
}

// Notification Triggers:
1. Examination Opened → Faculty
2. Question Paper Submitted → Module Coordinator
3. Scrutinizer Assigned → Scrutinizer
4. Scrutiny Report Completed → Module Coordinator
5. Corrections Required → Faculty
6. Paper Approved → Faculty & Exam Coordinator
7. Sent for Printing → Printing Department
```

### Notification Templates
```
1. Examination Opened:
   Subject: "New Examination Scheduled - {ModuleName}"
   Body: "An examination for {ModuleName} has been scheduled on {ExamDate}. 
          Please submit your question paper by {Deadline}."

2. Scrutiny Report:
   Subject: "Question Paper Requires Corrections - {ModuleName}"
   Body: "Your question paper for {ModuleName} has been reviewed. 
          Corrections are required. Please review the scrutiny report."

3. Paper Approved:
   Subject: "Question Paper Approved - {ModuleName}"
   Body: "Congratulations! Your question paper for {ModuleName} has been approved."
```

---

## 🎨 UI/UX Design Specifications

### Color Palette
```css
Primary (Dark Blue):    #1e3a5f
Primary Hover:          #2d4a6f
Background:             #f9fafb (gray-50)
Card Background:        #ffffff
Text Primary:           #111827 (gray-900)
Text Secondary:         #6b7280 (gray-600)

Status Colors:
- Not Submitted:        #f3f4f6 / #1f2937 (gray)
- Submitted:            #dbeafe / #1e40af (blue)
- Under Scrutiny:       #fef3c7 / #92400e (yellow)
- Correction Required:  #fee2e2 / #991b1b (red)
- Corrected Submitted:  #f3e8ff / #6b21a8 (purple)
- Approved:             #dcfce7 / #166534 (green)
- Sent for Printing:    #d1fae5 / #065f46 (emerald)
```

### Typography
```
Headings: System default
Body: System default
Font Sizes: Tailwind CSS utility classes
```

### Responsive Breakpoints
```
Mobile:  < 640px   (sm)
Tablet:  640px+    (md: 768px+)
Desktop: 1024px+   (lg)
Wide:    1280px+   (xl)
```

---

## 🔄 Entity Models (.NET)

### User Model
```csharp
public class User
{
    public string UserId { get; set; }
    public string Name { get; set; }
    public string Email { get; set; }
    public string PasswordHash { get; set; }
    public UserRole Role { get; set; }
    public string Department { get; set; }
    public string PhoneNumber { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    
    // Navigation properties
    public ICollection<Module> ModulesAsCoordinator { get; set; }
    public ICollection<QuestionPaper> QuestionPapers { get; set; }
    public ICollection<ScrutinyReport> ScrutinyReports { get; set; }
}

public enum UserRole
{
    HOD,
    EXAM_COORDINATOR,
    MODULE_COORDINATOR,
    SCRUTINIZER,
    FACULTY
}
```

### Module Model
```csharp
public class Module
{
    public string ModuleId { get; set; }
    public string ModuleCode { get; set; }
    public string ModuleName { get; set; }
    public int Semester { get; set; }
    public int AcademicYear { get; set; }
    public int Credits { get; set; }
    public string ModuleCoordinatorId { get; set; }
    public string ExamCoordinatorId { get; set; }
    public string CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    
    // Navigation properties
    public User ModuleCoordinator { get; set; }
    public User ExamCoordinator { get; set; }
    public User Creator { get; set; }
    public ICollection<QuestionPaper> QuestionPapers { get; set; }
}
```

### QuestionPaper Model
```csharp
public class QuestionPaper
{
    public string PaperId { get; set; }
    public string ModuleId { get; set; }
    public string FacultyId { get; set; }
    public string ScrutinizerId { get; set; }
    public DateTime ExamDate { get; set; }
    public WorkflowStatus Status { get; set; }
    public int Version { get; set; }
    public string PdfFilePath { get; set; }
    public DateTime? SubmittedAt { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    
    // Navigation properties
    public Module Module { get; set; }
    public User Faculty { get; set; }
    public User Scrutinizer { get; set; }
    public ScrutinyReport ScrutinyReport { get; set; }
}

public enum WorkflowStatus
{
    NOT_SUBMITTED,
    SUBMITTED,
    UNDER_SCRUTINY,
    CORRECTION_REQUIRED,
    CORRECTED_SUBMITTED,
    APPROVED,
    SENT_FOR_PRINTING
}
```

### ScrutinyReport Model
```csharp
public class ScrutinyReport
{
    public string ReportId { get; set; }
    public string PaperId { get; set; }
    public string ScrutinizerId { get; set; }
    public int OverallRating { get; set; }
    public string Recommendations { get; set; }
    public Decision Decision { get; set; }
    public DateTime SubmittedAt { get; set; }
    public bool SignedByModuleCoordinator { get; set; }
    public DateTime? SignedAt { get; set; }
    
    // Navigation properties
    public QuestionPaper QuestionPaper { get; set; }
    public User Scrutinizer { get; set; }
    public ICollection<ScrutinyIssue> Issues { get; set; }
}

public class ScrutinyIssue
{
    public string IssueId { get; set; }
    public string ReportId { get; set; }
    public string Category { get; set; }
    public Severity Severity { get; set; }
    public string Description { get; set; }
    
    // Navigation properties
    public ScrutinyReport Report { get; set; }
}

public enum Decision
{
    APPROVED,
    CORRECTIONS_REQUIRED
}

public enum Severity
{
    HIGH,
    MEDIUM,
    LOW
}
```

---

## 📝 Key Features Summary

### For HOD
- Create and manage course modules
- Assign Module Coordinators and Exam Coordinators
- View overall system statistics
- Manage faculty members

### For Exam Coordinator
- Open new examinations
- Track complete workflow status
- Approve corrected question papers
- Forward approved papers for printing
- Send notifications to faculty

### For Module Coordinator
- Assign Scrutinizers to question papers
- Receive and review scrutiny reports
- Sign and send reports to faculty
- Monitor module-specific activities

### For Scrutinizer
- Receive anonymous question papers
- Submit structured scrutiny reports
- Rate paper quality
- Identify issues with severity levels
- Provide recommendations

### For Normal Faculty
- Upload question papers in PDF format
- View scrutiny reports
- Make corrections based on feedback
- Re-upload corrected papers
- Track submission status

---

## 🚀 Deployment Considerations

### Frontend Deployment
- Build: `npm run build`
- Deploy to: Vercel, Netlify, or any static hosting
- Environment variables for API endpoints

### Backend Deployment
- Deploy to: Azure App Service, AWS, or IIS
- Configure MySQL connection string
- Set up CORS for frontend domain
- Configure JWT secret keys
- Set up file storage (Azure Blob Storage / AWS S3)

### Database Deployment
- MySQL Server 8.0+
- Configure backup strategy
- Set up replication for high availability
- Implement query optimization with proper indexing

---

## 📚 Technology Stack

### Current Frontend
- React 18.3.1
- TypeScript
- React Router 7
- Tailwind CSS 4
- Shadcn UI Components
- Lucide Icons

### Proposed Backend
- ASP.NET Core 8.0 Web API
- Entity Framework Core 8.0
- MySQL 8.0
- JWT Authentication
- AutoMapper
- FluentValidation

### Development Tools
- Vite (Build tool)
- Visual Studio / VS Code
- MySQL Workbench
- Postman (API testing)

---

## 🎯 Future Enhancements

1. **Real-time Notifications** - WebSocket/SignalR integration
2. **Document Preview** - In-browser PDF viewer
3. **Mobile Application** - React Native mobile app
4. **Analytics Dashboard** - Advanced reporting with charts
5. **Audit Trail** - Complete activity logging
6. **Multi-language Support** - i18n implementation
7. **Bulk Operations** - Upload/approve multiple papers
8. **Integration** - Connect with existing university systems

---

*This documentation is prepared for academic presentation and viva purposes.*
