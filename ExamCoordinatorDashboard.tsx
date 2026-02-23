import { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { StatsCard } from '../components/StatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { FileText, CheckCircle, Clock, AlertCircle, LayoutDashboard, ClipboardList, Send, Plus } from 'lucide-react';
import { mockQuestionPapers, getStatusColor, getStatusLabel, mockModules } from '../data/mockData';
import { toast } from 'sonner';

export function ExamCoordinatorDashboard() {
  const [activeView, setActiveView] = useState('dashboard');
  const [isOpenExamOpen, setIsOpenExamOpen] = useState(false);

  const sidebarItems = [
    { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', active: activeView === 'dashboard', onClick: () => setActiveView('dashboard') },
    { icon: <ClipboardList className="w-5 h-5" />, label: 'Workflow Status', active: activeView === 'workflow', onClick: () => setActiveView('workflow') },
    { icon: <CheckCircle className="w-5 h-5" />, label: 'Approve Papers', active: activeView === 'approve', onClick: () => setActiveView('approve') },
    { icon: <Send className="w-5 h-5" />, label: 'Send for Printing', active: activeView === 'printing', onClick: () => setActiveView('printing') },
  ];

  const handleOpenExam = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Examination opened successfully! Notifications sent to all faculty members.');
    setIsOpenExamOpen(false);
  };

  const handleApprove = (paperId: string) => {
    toast.success('Question paper approved successfully!');
  };

  const handleSendForPrinting = (paperId: string) => {
    toast.success('Question paper sent for printing!');
  };

  const stats = {
    total: mockQuestionPapers.length,
    notSubmitted: mockQuestionPapers.filter(q => q.status === 'NOT_SUBMITTED').length,
    underReview: mockQuestionPapers.filter(q => q.status === 'UNDER_SCRUTINY' || q.status === 'SUBMITTED').length,
    approved: mockQuestionPapers.filter(q => q.status === 'APPROVED' || q.status === 'SENT_FOR_PRINTING').length,
  };

  return (
    <DashboardLayout
      role="Exam Coordinator"
      userName="Prof. Sarah Johnson"
      sidebarItems={sidebarItems}
    >
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        {activeView === 'dashboard' && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <StatsCard
                title="Total Papers"
                value={stats.total}
                icon={FileText}
                bgColor="bg-blue-500"
              />
              <StatsCard
                title="Not Submitted"
                value={stats.notSubmitted}
                icon={AlertCircle}
                bgColor="bg-red-500"
              />
              <StatsCard
                title="Under Review"
                value={stats.underReview}
                icon={Clock}
                bgColor="bg-yellow-500"
              />
              <StatsCard
                title="Approved"
                value={stats.approved}
                icon={CheckCircle}
                bgColor="bg-green-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 mb-8">
              <Dialog open={isOpenExamOpen} onOpenChange={setIsOpenExamOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-[#1e3a5f] hover:bg-[#2d4a6f]">
                    <Plus className="w-4 h-4 mr-2" />
                    Open New Examination
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[525px]">
                  <DialogHeader>
                    <DialogTitle>Open New Examination</DialogTitle>
                    <DialogDescription>
                      Schedule a new examination and notify faculty members
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleOpenExam} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor="examModule">Module</Label>
                      <Select>
                        <SelectTrigger id="examModule">
                          <SelectValue placeholder="Select module" />
                        </SelectTrigger>
                        <SelectContent>
                          {mockModules.map(module => (
                            <SelectItem key={module.id} value={module.id}>
                              {module.code} - {module.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="examDate">Examination Date</Label>
                      <Input id="examDate" type="date" required />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="submissionDeadline">Submission Deadline</Label>
                      <Input id="submissionDeadline" type="date" required />
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                      <Button type="button" variant="outline" onClick={() => setIsOpenExamOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" className="bg-[#1e3a5f] hover:bg-[#2d4a6f]">
                        Open Examination
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Quick Status Overview */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Workflow Status Overview</CardTitle>
                <CardDescription>Current status of all question papers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockQuestionPapers.map((paper) => (
                    <div key={paper.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50 rounded-lg gap-3">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{paper.moduleName}</p>
                        <p className="text-sm text-gray-600">Faculty: {paper.facultyName}</p>
                        <p className="text-xs text-gray-500 mt-1">Exam Date: {new Date(paper.examDate).toLocaleDateString()}</p>
                      </div>
                      <Badge className={getStatusColor(paper.status)}>
                        {getStatusLabel(paper.status)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Pending Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Pending Actions</CardTitle>
                <CardDescription>Papers requiring your attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div>
                      <p className="font-medium text-red-900">Not Submitted</p>
                      <p className="text-sm text-red-700">{stats.notSubmitted} papers pending submission</p>
                    </div>
                    <AlertCircle className="w-5 h-5 text-red-500" />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                    <div>
                      <p className="font-medium text-yellow-900">Under Review</p>
                      <p className="text-sm text-yellow-700">{stats.underReview} papers in scrutiny process</p>
                    </div>
                    <Clock className="w-5 h-5 text-yellow-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {activeView === 'workflow' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Workflow Status Tracking</h2>
              <p className="text-gray-600">Monitor the complete workflow of all question papers</p>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Module</TableHead>
                      <TableHead>Faculty</TableHead>
                      <TableHead>Exam Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Submitted On</TableHead>
                      <TableHead>Version</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockQuestionPapers.map((paper) => (
                      <TableRow key={paper.id}>
                        <TableCell className="font-medium">{paper.moduleName}</TableCell>
                        <TableCell>{paper.facultyName}</TableCell>
                        <TableCell>{new Date(paper.examDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(paper.status)}>
                            {getStatusLabel(paper.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {paper.submittedAt
                            ? new Date(paper.submittedAt).toLocaleDateString()
                            : '-'}
                        </TableCell>
                        <TableCell>v{paper.version}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}

        {activeView === 'approve' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Approve Question Papers</h2>
              <p className="text-gray-600">Review and approve corrected question papers</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {mockQuestionPapers
                .filter(p => p.status === 'CORRECTED_SUBMITTED')
                .map((paper) => (
                  <Card key={paper.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle>{paper.moduleName}</CardTitle>
                          <CardDescription>Faculty: {paper.facultyName}</CardDescription>
                        </div>
                        <Badge className={getStatusColor(paper.status)}>
                          {getStatusLabel(paper.status)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Exam Date:</span>
                            <p className="font-medium">{new Date(paper.examDate).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Version:</span>
                            <p className="font-medium">v{paper.version}</p>
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <Button
                            onClick={() => handleApprove(paper.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Approve Paper
                          </Button>
                          <Button variant="outline">View PDF</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              {mockQuestionPapers.filter(p => p.status === 'CORRECTED_SUBMITTED').length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <CheckCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">No papers awaiting approval</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </>
        )}

        {activeView === 'printing' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Send for Printing</h2>
              <p className="text-gray-600">Forward approved papers to the printing department</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {mockQuestionPapers
                .filter(p => p.status === 'APPROVED')
                .map((paper) => (
                  <Card key={paper.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle>{paper.moduleName}</CardTitle>
                          <CardDescription>Faculty: {paper.facultyName}</CardDescription>
                        </div>
                        <Badge className={getStatusColor(paper.status)}>
                          {getStatusLabel(paper.status)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Exam Date:</span>
                            <p className="font-medium">{new Date(paper.examDate).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Version:</span>
                            <p className="font-medium">v{paper.version}</p>
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <Button
                            onClick={() => handleSendForPrinting(paper.id)}
                            className="bg-[#1e3a5f] hover:bg-[#2d4a6f]"
                          >
                            <Send className="w-4 h-4 mr-2" />
                            Send for Printing
                          </Button>
                          <Button variant="outline">View PDF</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              {mockQuestionPapers.filter(p => p.status === 'APPROVED').length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Send className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">No approved papers ready for printing</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
