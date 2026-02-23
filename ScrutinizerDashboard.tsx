import { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { StatsCard } from '../components/StatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { FileText, CheckCircle, Clock, AlertTriangle, LayoutDashboard, ClipboardCheck, Send } from 'lucide-react';
import { mockQuestionPapers, getStatusColor, getStatusLabel } from '../data/mockData';
import { toast } from 'sonner';

export function ScrutinizerDashboard() {
  const [activeView, setActiveView] = useState('dashboard');
  const [isSubmitReportOpen, setIsSubmitReportOpen] = useState(false);
  const [selectedPaper, setSelectedPaper] = useState<string | null>(null);

  const sidebarItems = [
    { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', active: activeView === 'dashboard', onClick: () => setActiveView('dashboard') },
    { icon: <Clock className="w-5 h-5" />, label: 'Assigned Papers', active: activeView === 'assigned', onClick: () => setActiveView('assigned') },
    { icon: <ClipboardCheck className="w-5 h-5" />, label: 'Submit Report', active: activeView === 'submit', onClick: () => setActiveView('submit') },
    { icon: <CheckCircle className="w-5 h-5" />, label: 'Completed', active: activeView === 'completed', onClick: () => setActiveView('completed') },
  ];

  const myAssignments = mockQuestionPapers.filter(p => p.scrutinizerId === '4');
  
  const stats = {
    total: myAssignments.length,
    pending: myAssignments.filter(p => p.status === 'UNDER_SCRUTINY').length,
    completed: myAssignments.filter(p => p.status === 'CORRECTION_REQUIRED' || p.status === 'APPROVED').length,
    approved: myAssignments.filter(p => p.status === 'APPROVED').length,
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Scrutiny report submitted successfully!');
    setIsSubmitReportOpen(false);
    setSelectedPaper(null);
  };

  const openReportDialog = (paperId: string) => {
    setSelectedPaper(paperId);
    setIsSubmitReportOpen(true);
  };

  return (
    <DashboardLayout
      role="Scrutinizer"
      userName="Dr. Emily Davis"
      sidebarItems={sidebarItems}
    >
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        {activeView === 'dashboard' && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <StatsCard
                title="Total Assignments"
                value={stats.total}
                icon={FileText}
                bgColor="bg-blue-500"
              />
              <StatsCard
                title="Pending Review"
                value={stats.pending}
                icon={Clock}
                bgColor="bg-yellow-500"
              />
              <StatsCard
                title="Completed"
                value={stats.completed}
                icon={CheckCircle}
                bgColor="bg-green-500"
              />
              <StatsCard
                title="Approved"
                value={stats.approved}
                icon={CheckCircle}
                bgColor="bg-emerald-500"
              />
            </div>

            {/* Pending Reviews */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Pending Reviews</CardTitle>
                <CardDescription>Question papers awaiting your scrutiny</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myAssignments.filter(p => p.status === 'UNDER_SCRUTINY').map((paper) => (
                    <div key={paper.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-yellow-50 rounded-lg gap-3 border border-yellow-200">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{paper.moduleName}</p>
                        <p className="text-sm text-gray-600">Paper ID: {paper.id} (Anonymous)</p>
                        <p className="text-xs text-gray-500 mt-1">Exam Date: {new Date(paper.examDate).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={getStatusColor(paper.status)}>
                          {getStatusLabel(paper.status)}
                        </Badge>
                        <Button
                          size="sm"
                          className="bg-[#1e3a5f] hover:bg-[#2d4a6f]"
                          onClick={() => openReportDialog(paper.id)}
                        >
                          Review Now
                        </Button>
                      </div>
                    </div>
                  ))}
                  {myAssignments.filter(p => p.status === 'UNDER_SCRUTINY').length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-500" />
                      <p>No pending reviews. Great work!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activities */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Completed Reviews</CardTitle>
                <CardDescription>Your recently submitted scrutiny reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myAssignments
                    .filter(p => p.status === 'CORRECTION_REQUIRED' || p.status === 'APPROVED')
                    .slice(0, 3)
                    .map((paper) => (
                      <div key={paper.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2" />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{paper.moduleName}</p>
                          <p className="text-sm text-gray-600">Paper ID: {paper.id}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge className={getStatusColor(paper.status)}>
                              {getStatusLabel(paper.status)}
                            </Badge>
                            {paper.submittedAt && (
                              <span className="text-xs text-gray-500">
                                Submitted: {new Date(paper.submittedAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            {/* Submit Report Dialog */}
            <Dialog open={isSubmitReportOpen} onOpenChange={setIsSubmitReportOpen}>
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Submit Scrutiny Report</DialogTitle>
                  <DialogDescription>
                    Provide detailed feedback on the question paper
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmitReport} className="space-y-4 mt-4">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Note:</strong> This review is anonymous. Faculty identity is hidden to ensure unbiased evaluation.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paperQuality">Overall Paper Quality (1-10)</Label>
                    <Input
                      id="paperQuality"
                      type="number"
                      min="1"
                      max="10"
                      placeholder="Rate from 1 to 10"
                      required
                    />
                  </div>

                  <div className="space-y-3">
                    <Label>Issue Category 1</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="category1" className="text-xs">Category</Label>
                        <Select>
                          <SelectTrigger id="category1">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="clarity">Question Clarity</SelectItem>
                            <SelectItem value="marks">Marking Scheme</SelectItem>
                            <SelectItem value="format">Format Compliance</SelectItem>
                            <SelectItem value="difficulty">Difficulty Level</SelectItem>
                            <SelectItem value="coverage">Syllabus Coverage</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="severity1" className="text-xs">Severity</Label>
                        <Select>
                          <SelectTrigger id="severity1">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="HIGH">High</SelectItem>
                            <SelectItem value="MEDIUM">Medium</SelectItem>
                            <SelectItem value="LOW">Low</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Textarea
                      placeholder="Describe the issue in detail..."
                      rows={2}
                    />
                  </div>

                  <div className="space-y-3">
                    <Label>Issue Category 2 (Optional)</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="category2" className="text-xs">Category</Label>
                        <Select>
                          <SelectTrigger id="category2">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="clarity">Question Clarity</SelectItem>
                            <SelectItem value="marks">Marking Scheme</SelectItem>
                            <SelectItem value="format">Format Compliance</SelectItem>
                            <SelectItem value="difficulty">Difficulty Level</SelectItem>
                            <SelectItem value="coverage">Syllabus Coverage</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="severity2" className="text-xs">Severity</Label>
                        <Select>
                          <SelectTrigger id="severity2">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="HIGH">High</SelectItem>
                            <SelectItem value="MEDIUM">Medium</SelectItem>
                            <SelectItem value="LOW">Low</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Textarea
                      placeholder="Describe the issue in detail..."
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="recommendations">Recommendations</Label>
                    <Textarea
                      id="recommendations"
                      placeholder="Provide specific recommendations for improvement..."
                      rows={4}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="decision">Decision</Label>
                    <Select required>
                      <SelectTrigger id="decision">
                        <SelectValue placeholder="Select decision" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="approved">Approve (No corrections needed)</SelectItem>
                        <SelectItem value="corrections">Corrections Required</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex justify-end gap-3 mt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsSubmitReportOpen(false);
                        setSelectedPaper(null);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-[#1e3a5f] hover:bg-[#2d4a6f]">
                      <Send className="w-4 h-4 mr-2" />
                      Submit Report
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </>
        )}

        {activeView === 'assigned' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Assigned Papers</h2>
              <p className="text-gray-600">All question papers assigned to you for scrutiny</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {myAssignments.map((paper) => (
                <Card key={paper.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{paper.moduleName}</CardTitle>
                        <CardDescription>Paper ID: {paper.id} • Anonymous Review</CardDescription>
                      </div>
                      <Badge className={getStatusColor(paper.status)}>
                        {getStatusLabel(paper.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Exam Date:</span>
                          <p className="font-medium">{new Date(paper.examDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Version:</span>
                          <p className="font-medium">v{paper.version}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Assigned On:</span>
                          <p className="font-medium">{paper.submittedAt ? new Date(paper.submittedAt).toLocaleDateString() : '-'}</p>
                        </div>
                      </div>

                      {paper.status === 'UNDER_SCRUTINY' && (
                        <div className="flex gap-3">
                          <Button
                            className="bg-[#1e3a5f] hover:bg-[#2d4a6f]"
                            onClick={() => openReportDialog(paper.id)}
                          >
                            <ClipboardCheck className="w-4 h-4 mr-2" />
                            Start Review
                          </Button>
                          <Button variant="outline">View PDF</Button>
                        </div>
                      )}

                      {paper.status !== 'UNDER_SCRUTINY' && (
                        <Button variant="outline">View Submitted Report</Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        {activeView === 'submit' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Submit Scrutiny Report</h2>
              <p className="text-gray-600">Complete and submit your review reports</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {myAssignments.filter(p => p.status === 'UNDER_SCRUTINY').map((paper) => (
                <Card key={paper.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{paper.moduleName}</CardTitle>
                        <CardDescription>Paper ID: {paper.id}</CardDescription>
                      </div>
                      <Badge className="bg-yellow-100 text-yellow-800">
                        Awaiting Review
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-sm text-blue-800">
                          This is an anonymous review. Faculty information is hidden to ensure objective evaluation.
                        </p>
                      </div>

                      <div className="flex gap-3">
                        <Button
                          className="bg-[#1e3a5f] hover:bg-[#2d4a6f]"
                          onClick={() => openReportDialog(paper.id)}
                        >
                          <ClipboardCheck className="w-4 h-4 mr-2" />
                          Complete Review Form
                        </Button>
                        <Button variant="outline">Download PDF</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {myAssignments.filter(p => p.status === 'UNDER_SCRUTINY').length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <CheckCircle className="w-12 h-12 mx-auto text-green-500 mb-4" />
                    <p className="text-gray-600">All assigned papers have been reviewed!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </>
        )}

        {activeView === 'completed' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Completed Reviews</h2>
              <p className="text-gray-600">History of your submitted scrutiny reports</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {myAssignments
                .filter(p => p.status !== 'UNDER_SCRUTINY')
                .map((paper) => (
                  <Card key={paper.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle>{paper.moduleName}</CardTitle>
                          <CardDescription>Paper ID: {paper.id}</CardDescription>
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
                            <span className="text-gray-600">Completed On:</span>
                            <p className="font-medium">
                              {paper.submittedAt ? new Date(paper.submittedAt).toLocaleDateString() : '-'}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-600">Decision:</span>
                            <p className="font-medium">
                              {paper.status === 'APPROVED' ? 'Approved' : 'Corrections Required'}
                            </p>
                          </div>
                        </div>

                        <Button variant="outline" size="sm">
                          View Report Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              {myAssignments.filter(p => p.status !== 'UNDER_SCRUTINY').length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <FileText className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">No completed reviews yet</p>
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
