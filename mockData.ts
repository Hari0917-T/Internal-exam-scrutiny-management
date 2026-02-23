// Mock data types
export type UserRole = 'HOD' | 'EXAM_COORDINATOR' | 'MODULE_COORDINATOR' | 'SCRUTINIZER' | 'FACULTY';

export type WorkflowStatus = 
  | 'NOT_SUBMITTED' 
  | 'SUBMITTED' 
  | 'UNDER_SCRUTINY' 
  | 'CORRECTION_REQUIRED' 
  | 'CORRECTED_SUBMITTED' 
  | 'APPROVED' 
  | 'SENT_FOR_PRINTING';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
}

export interface Module {
  id: string;
  code: string;
  name: string;
  semester: number;
  year: number;
  credits: number;
  moduleCoordinatorId: string;
  examCoordinatorId: string;
  createdBy: string;
  createdAt: string;
}

export interface QuestionPaper {
  id: string;
  moduleId: string;
  moduleName: string;
  facultyId: string;
  facultyName: string;
  examDate: string;
  status: WorkflowStatus;
  submittedAt?: string;
  scrutinizerId?: string;
  scrutinyReport?: ScrutinyReport;
  pdfUrl?: string;
  version: number;
}

export interface ScrutinyReport {
  id: string;
  questionPaperId: string;
  scrutinizerId: string;
  submittedAt: string;
  overallRating: number;
  issues: ScrutinyIssue[];
  recommendations: string;
  approved: boolean;
}

export interface ScrutinyIssue {
  category: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR';
  read: boolean;
  createdAt: string;
}

export interface Activity {
  id: string;
  userId: string;
  action: string;
  description: string;
  timestamp: string;
}

// Mock Users
export const mockUsers: User[] = [
  { id: '1', name: 'Dr. John Smith', email: 'hod@university.edu', role: 'HOD', department: 'Computer Science' },
  { id: '2', name: 'Prof. Sarah Johnson', email: 'examcoord@university.edu', role: 'EXAM_COORDINATOR', department: 'Computer Science' },
  { id: '3', name: 'Dr. Michael Brown', email: 'modulecoord@university.edu', role: 'MODULE_COORDINATOR', department: 'Computer Science' },
  { id: '4', name: 'Dr. Emily Davis', email: 'scrutinizer@university.edu', role: 'SCRUTINIZER', department: 'Computer Science' },
  { id: '5', name: 'Prof. Robert Wilson', email: 'faculty@university.edu', role: 'FACULTY', department: 'Computer Science' },
  { id: '6', name: 'Prof. Lisa Anderson', email: 'faculty2@university.edu', role: 'FACULTY', department: 'Computer Science' },
  { id: '7', name: 'Dr. James Taylor', email: 'scrutinizer2@university.edu', role: 'SCRUTINIZER', department: 'Computer Science' },
];

// Mock Modules
export const mockModules: Module[] = [
  {
    id: 'M001',
    code: 'CS101',
    name: 'Data Structures and Algorithms',
    semester: 3,
    year: 2026,
    credits: 4,
    moduleCoordinatorId: '3',
    examCoordinatorId: '2',
    createdBy: '1',
    createdAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 'M002',
    code: 'CS102',
    name: 'Database Management Systems',
    semester: 3,
    year: 2026,
    credits: 4,
    moduleCoordinatorId: '3',
    examCoordinatorId: '2',
    createdBy: '1',
    createdAt: '2026-01-15T10:30:00Z',
  },
  {
    id: 'M003',
    code: 'CS103',
    name: 'Operating Systems',
    semester: 4,
    year: 2026,
    credits: 3,
    moduleCoordinatorId: '3',
    examCoordinatorId: '2',
    createdBy: '1',
    createdAt: '2026-01-15T11:00:00Z',
  },
  {
    id: 'M004',
    code: 'CS104',
    name: 'Computer Networks',
    semester: 4,
    year: 2026,
    credits: 4,
    moduleCoordinatorId: '3',
    examCoordinatorId: '2',
    createdBy: '1',
    createdAt: '2026-01-15T11:30:00Z',
  },
];

// Mock Question Papers
export const mockQuestionPapers: QuestionPaper[] = [
  {
    id: 'QP001',
    moduleId: 'M001',
    moduleName: 'Data Structures and Algorithms',
    facultyId: '5',
    facultyName: 'Prof. Robert Wilson',
    examDate: '2026-03-15',
    status: 'APPROVED',
    submittedAt: '2026-02-10T14:30:00Z',
    scrutinizerId: '4',
    pdfUrl: '/uploads/qp001.pdf',
    version: 1,
  },
  {
    id: 'QP002',
    moduleId: 'M002',
    moduleName: 'Database Management Systems',
    facultyId: '5',
    facultyName: 'Prof. Robert Wilson',
    examDate: '2026-03-18',
    status: 'CORRECTION_REQUIRED',
    submittedAt: '2026-02-12T09:15:00Z',
    scrutinizerId: '4',
    pdfUrl: '/uploads/qp002.pdf',
    version: 1,
  },
  {
    id: 'QP003',
    moduleId: 'M003',
    moduleName: 'Operating Systems',
    facultyId: '6',
    facultyName: 'Prof. Lisa Anderson',
    examDate: '2026-03-20',
    status: 'UNDER_SCRUTINY',
    submittedAt: '2026-02-15T11:00:00Z',
    scrutinizerId: '7',
    pdfUrl: '/uploads/qp003.pdf',
    version: 1,
  },
  {
    id: 'QP004',
    moduleId: 'M004',
    moduleName: 'Computer Networks',
    facultyId: '6',
    facultyName: 'Prof. Lisa Anderson',
    examDate: '2026-03-22',
    status: 'NOT_SUBMITTED',
    version: 1,
  },
];

// Mock Notifications
export const mockNotifications: Notification[] = [
  {
    id: 'N001',
    userId: '5',
    title: 'Scrutiny Report Received',
    message: 'Your question paper for DBMS requires corrections.',
    type: 'WARNING',
    read: false,
    createdAt: '2026-02-20T09:00:00Z',
  },
  {
    id: 'N002',
    userId: '5',
    title: 'Question Paper Approved',
    message: 'Your DSA question paper has been approved.',
    type: 'SUCCESS',
    read: false,
    createdAt: '2026-02-19T14:30:00Z',
  },
  {
    id: 'N003',
    userId: '4',
    title: 'New Assignment',
    message: 'You have been assigned to scrutinize a new question paper.',
    type: 'INFO',
    read: false,
    createdAt: '2026-02-18T10:00:00Z',
  },
];

// Mock Activities
export const mockActivities: Activity[] = [
  {
    id: 'A001',
    userId: '5',
    action: 'Question Paper Submitted',
    description: 'Submitted question paper for Database Management Systems',
    timestamp: '2026-02-12T09:15:00Z',
  },
  {
    id: 'A002',
    userId: '4',
    action: 'Scrutiny Completed',
    description: 'Completed scrutiny for DSA question paper',
    timestamp: '2026-02-15T16:45:00Z',
  },
  {
    id: 'A003',
    userId: '2',
    action: 'Paper Approved',
    description: 'Approved DSA question paper for printing',
    timestamp: '2026-02-19T14:30:00Z',
  },
];

export const getStatusColor = (status: WorkflowStatus): string => {
  const colors: Record<WorkflowStatus, string> = {
    NOT_SUBMITTED: 'bg-gray-100 text-gray-800',
    SUBMITTED: 'bg-blue-100 text-blue-800',
    UNDER_SCRUTINY: 'bg-yellow-100 text-yellow-800',
    CORRECTION_REQUIRED: 'bg-red-100 text-red-800',
    CORRECTED_SUBMITTED: 'bg-purple-100 text-purple-800',
    APPROVED: 'bg-green-100 text-green-800',
    SENT_FOR_PRINTING: 'bg-emerald-100 text-emerald-800',
  };
  return colors[status];
};

export const getStatusLabel = (status: WorkflowStatus): string => {
  const labels: Record<WorkflowStatus, string> = {
    NOT_SUBMITTED: 'Not Submitted',
    SUBMITTED: 'Submitted',
    UNDER_SCRUTINY: 'Under Scrutiny',
    CORRECTION_REQUIRED: 'Correction Required',
    CORRECTED_SUBMITTED: 'Corrected Submitted',
    APPROVED: 'Approved',
    SENT_FOR_PRINTING: 'Sent for Printing',
  };
  return labels[status];
};
