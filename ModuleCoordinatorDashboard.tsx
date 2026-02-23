import { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { StatsCard } from '../components/StatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { BookOpen, Users, FileCheck, Send, LayoutDashboard, UserPlus, ClipboardCheck } from 'lucide-react';
import { mockModules, mockUsers, mockQuestionPapers, getStatusColor, getStatusLabel } from '../data/mockData';
import { toast } from 'sonner';

export function ModuleCoordinatorDashboard() {
  const [activeView, setActiveView] = useState('dashboard');
  const [isAssignScrutinizerOpen, setIsAssignScrutinizerOpen] = useState(false);

  const sidebarItems = [
    { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', active: activeView === 'dashboard', onClick: () => setActiveView('dashboard') },
    { icon: <BookOpen className="w-5 h-5" />, label: 'My Modules', active: activeView === 'modules', onClick: () => setActiveView('modules') },
    { icon: <UserPlus className="w-5 h-5" />, label: 'Assign Scrutinizers', active: activeView === 'assign', onClick: () => setActiveView('assign') },
    { icon: <ClipboardCheck className="w-5 h-5" />, label: 'Scrutiny Reports', active: activeView === 'reports', onClick: () => setActiveView('reports') },
  ];

  const myModules = mockModules.filter(m => m.moduleCoordinatorId === '3');
  const scrutinizers = mockUsers.filter(u => u.role === 'SCRUTINIZER');

  const stats = {
    totalModules: myModules.length,
    totalScrutinizers: scrutinizers.length,
    pendingReports: 2,
    completedReports: 3,
  };

  const handleAssignScrutinizer = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Scrutinizer assigned successfully!');
    setIsAssignScrutinizerOpen(false);
  };

  const handleSendReport = (paperId: string) => {
    toast.success('Scrutiny report sent to faculty member!');
  };

  return (
    <DashboardLayout
      role="Module Coordinator"
      userName="Dr. Michael Brown"
      sidebarItems={sidebarItems}
    >
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        {activeView === 'dashboard' && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <StatsCard
                title="My Modules"
                value={stats.totalModules}
                icon={BookOpen}
                bgColor="bg-blue-500"
              />
              <StatsCard
                title="Scrutinizers"
                value={stats.totalScrutinizers}
                icon={Users}
                bgColor="bg-purple-500"
              />
              <StatsCard
                title="Pending Reports"
                value={stats.pendingReports}
                icon={FileCheck}
                bgColor="bg-yellow-500"
              />
              <StatsCard
                title="Completed"
                value={stats.completedReports}
                icon={Send}
                bgColor="bg-green-500"
              />
            </div>

            {/* My Modules Overview */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>My Modules</CardTitle>
                <CardDescription>Modules under your coordination</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myModules.map((module) => {
                    const examCoord = mockUsers.find(u => u.id === module.examCoordinatorId);
                    return (
                      <div key={module.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-900">{module.name}</h3>
                            <p className="text-sm text-gray-600">{module.code}</p>
                          </div>
                          <Badge>{module.credits} Credits</Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Semester:</span>
                            <span className="font-medium">Semester {module.semester}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Exam Coordinator:</span>
                            <span className="font-medium">{examCoord?.name}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Scrutinizer Assignments */}
            <Card className="mb-8">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Scrutinizer Assignments</CardTitle>
                    <CardDescription>Current scrutinizer assignments for your modules</CardDescription>
                  </div>
                  <Button
                    className="bg-[#1e3a5f] hover:bg-[#2d4a6f]"
                    onClick={() => setActiveView('assign')}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Assign
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Module</TableHead>
                      <TableHead>Question Paper</TableHead>
                      <TableHead>Scrutinizer</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockQuestionPapers
                      .filter(qp => myModules.some(m => m.id === qp.moduleId))
                      .slice(0, 5)
                      .map((paper) => {
                        const scrutinizer = mockUsers.find(u => u.id === paper.scrutinizerId);
                        return (
                          <TableRow key={paper.id}>
                            <TableCell className="font-medium">{paper.moduleName}</TableCell>
                            <TableCell>{paper.id}</TableCell>
                            <TableCell>{scrutinizer?.name || 'Not Assigned'}</TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(paper.status)}>
                                {getStatusLabel(paper.status)}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Pending Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Pending Actions</CardTitle>
                <CardDescription>Tasks requiring your attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                    <div>
                      <p className="font-medium text-yellow-900">Reports to Send</p>
                      <p className="text-sm text-yellow-700">2 scrutiny reports ready to be sent to faculty</p>
                    </div>
                    <Button
                      size="sm"
                      className="bg-yellow-600 hover:bg-yellow-700"
                      onClick={() => setActiveView('reports')}
                    >
                      View Reports
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {activeView === 'modules' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Module Management</h2>
              <p className="text-gray-600">Modules under your coordination</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {myModules.map((module) => {
                const examCoord = mockUsers.find(u => u.id === module.examCoordinatorId);
                const modulePapers = mockQuestionPapers.filter(qp => qp.moduleId === module.id);
                
                return (
                  <Card key={module.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle>{module.name}</CardTitle>
                          <CardDescription>{module.code}</CardDescription>
                        </div>
                        <Badge>{module.credits} Credits</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Semester</span>
                            <p className="font-medium">Semester {module.semester}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Year</span>
                            <p className="font-medium">{module.year}</p>
                          </div>
                        </div>
                        
                        <div className="text-sm">
                          <span className="text-gray-600">Exam Coordinator</span>
                          <p className="font-medium">{examCoord?.name}</p>
                        </div>

                        <div className="pt-3 border-t border-gray-200">
                          <p className="text-sm text-gray-600 mb-2">Question Papers</p>
                          <div className="flex gap-2">
                            <Badge variant="outline">
                              {modulePapers.length} Total
                            </Badge>
                            <Badge className="bg-green-100 text-green-800">
                              {modulePapers.filter(p => p.status === 'APPROVED').length} Approved
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </>
        )}

        {activeView === 'assign' && (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Assign Scrutinizers</h2>
                <p className="text-gray-600">Assign scrutinizers to question papers</p>
              </div>
              <Dialog open={isAssignScrutinizerOpen} onOpenChange={setIsAssignScrutinizerOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-[#1e3a5f] hover:bg-[#2d4a6f]">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Assign Scrutinizer
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[525px]">
                  <DialogHeader>
                    <DialogTitle>Assign Scrutinizer</DialogTitle>
                    <DialogDescription>
                      Assign a scrutinizer to review a question paper
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAssignScrutinizer} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor="module">Module</Label>
                      <Select>
                        <SelectTrigger id="module">
                          <SelectValue placeholder="Select module" />
                        </SelectTrigger>
                        <SelectContent>
                          {myModules.map(module => (
                            <SelectItem key={module.id} value={module.id}>
                              {module.code} - {module.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="questionPaper">Question Paper</Label>
                      <Select>
                        <SelectTrigger id="questionPaper">
                          <SelectValue placeholder="Select question paper" />
                        </SelectTrigger>
                        <SelectContent>
                          {mockQuestionPapers
                            .filter(qp => myModules.some(m => m.id === qp.moduleId))
                            .map(paper => (
                              <SelectItem key={paper.id} value={paper.id}>
                                {paper.id} - {paper.facultyName}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="scrutinizer">Scrutinizer</Label>
                      <Select>
                        <SelectTrigger id="scrutinizer">
                          <SelectValue placeholder="Select scrutinizer" />
                        </SelectTrigger>
                        <SelectContent>
                          {scrutinizers.map(user => (
                            <SelectItem key={user.id} value={user.id}>
                              {user.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-blue-800">
                        Note: The scrutinizer will receive an anonymous copy of the question paper 
                        without faculty identification details.
                      </p>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                      <Button type="button" variant="outline" onClick={() => setIsAssignScrutinizerOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" className="bg-[#1e3a5f] hover:bg-[#2d4a6f]">
                        Assign Scrutinizer
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Paper ID</TableHead>
                      <TableHead>Module</TableHead>
                      <TableHead>Faculty</TableHead>
                      <TableHead>Scrutinizer</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockQuestionPapers
                      .filter(qp => myModules.some(m => m.id === qp.moduleId))
                      .map((paper) => {
                        const scrutinizer = mockUsers.find(u => u.id === paper.scrutinizerId);
                        return (
                          <TableRow key={paper.id}>
                            <TableCell className="font-medium">{paper.id}</TableCell>
                            <TableCell>{paper.moduleName}</TableCell>
                            <TableCell>{paper.facultyName}</TableCell>
                            <TableCell>{scrutinizer?.name || '-'}</TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(paper.status)}>
                                {getStatusLabel(paper.status)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {!paper.scrutinizerId && (
                                <Button size="sm" variant="outline">
                                  Assign
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}

        {activeView === 'reports' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Scrutiny Reports</h2>
              <p className="text-gray-600">Review and send scrutiny reports to faculty</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {mockQuestionPapers
                .filter(qp => myModules.some(m => m.id === qp.moduleId) && qp.status === 'CORRECTION_REQUIRED')
                .map((paper) => {
                  const scrutinizer = mockUsers.find(u => u.id === paper.scrutinizerId);
                  return (
                    <Card key={paper.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle>{paper.moduleName}</CardTitle>
                            <CardDescription>Scrutiny Report - {paper.id}</CardDescription>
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
                              <span className="text-gray-600">Faculty:</span>
                              <p className="font-medium">{paper.facultyName}</p>
                            </div>
                            <div>
                              <span className="text-gray-600">Scrutinizer:</span>
                              <p className="font-medium">{scrutinizer?.name}</p>
                            </div>
                          </div>

                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <h4 className="font-medium text-yellow-900 mb-2">Key Issues:</h4>
                            <ul className="space-y-1 text-sm text-yellow-800">
                              <li>• Question clarity needs improvement</li>
                              <li>• Marking scheme incomplete</li>
                              <li>• Format compliance issues</li>
                            </ul>
                          </div>

                          <div className="flex gap-3">
                            <Button
                              onClick={() => handleSendReport(paper.id)}
                              className="bg-[#1e3a5f] hover:bg-[#2d4a6f]"
                            >
                              <Send className="w-4 h-4 mr-2" />
                              Send Signed Report to Faculty
                            </Button>
                            <Button variant="outline">View Full Report</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              {mockQuestionPapers.filter(qp => myModules.some(m => m.id === qp.moduleId) && qp.status === 'CORRECTION_REQUIRED').length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <ClipboardCheck className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">No pending scrutiny reports</p>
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
