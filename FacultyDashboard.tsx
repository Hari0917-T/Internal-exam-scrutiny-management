import { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { StatsCard } from '../components/StatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { FileText, Upload, CheckCircle, AlertCircle, LayoutDashboard, FileCheck, Eye } from 'lucide-react';
import { mockQuestionPapers, getStatusColor, getStatusLabel } from '../data/mockData';
import { toast } from 'sonner';
import { Progress } from '../components/ui/progress';

export function FacultyDashboard() {
  const [activeView, setActiveView] = useState('dashboard');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const sidebarItems = [
    { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', active: activeView === 'dashboard', onClick: () => setActiveView('dashboard') },
    { icon: <Upload className="w-5 h-5" />, label: 'Upload Papers', active: activeView === 'upload', onClick: () => setActiveView('upload') },
    { icon: <FileCheck className="w-5 h-5" />, label: 'Scrutiny Reports', active: activeView === 'reports', onClick: () => setActiveView('reports') },
    { icon: <Eye className="w-5 h-5" />, label: 'My Submissions', active: activeView === 'submissions', onClick: () => setActiveView('submissions') },
  ];

  const myPapers = mockQuestionPapers.filter(p => p.facultyId === '5');

  const stats = {
    total: myPapers.length,
    submitted: myPapers.filter(p => p.status !== 'NOT_SUBMITTED').length,
    needsCorrection: myPapers.filter(p => p.status === 'CORRECTION_REQUIRED').length,
    approved: myPapers.filter(p => p.status === 'APPROVED' || p.status === 'SENT_FOR_PRINTING').length,
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error('Please select a PDF file');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a file to upload');
      return;
    }
    toast.success('Question paper uploaded successfully!');
    setIsUploadOpen(false);
    setSelectedFile(null);
  };

  return (
    <DashboardLayout
      role="Faculty Member"
      userName="Prof. Robert Wilson"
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
                title="Submitted"
                value={stats.submitted}
                icon={CheckCircle}
                bgColor="bg-green-500"
              />
              <StatsCard
                title="Needs Correction"
                value={stats.needsCorrection}
                icon={AlertCircle}
                bgColor="bg-red-500"
              />
              <StatsCard
                title="Approved"
                value={stats.approved}
                icon={FileCheck}
                bgColor="bg-emerald-500"
              />
            </div>

            {/* Pending Tasks */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Pending Tasks</CardTitle>
                <CardDescription>Actions requiring your immediate attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {myPapers.filter(p => p.status === 'NOT_SUBMITTED').length > 0 && (
                    <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-red-900">Upload Question Papers</p>
                        <p className="text-sm text-red-700">
                          {myPapers.filter(p => p.status === 'NOT_SUBMITTED').length} paper(s) pending submission
                        </p>
                      </div>
                      <Button
                        size="sm"
                        className="bg-red-600 hover:bg-red-700"
                        onClick={() => setActiveView('upload')}
                      >
                        Upload Now
                      </Button>
                    </div>
                  )}
                  {myPapers.filter(p => p.status === 'CORRECTION_REQUIRED').length > 0 && (
                    <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-yellow-900">Corrections Required</p>
                        <p className="text-sm text-yellow-700">
                          {myPapers.filter(p => p.status === 'CORRECTION_REQUIRED').length} paper(s) need corrections
                        </p>
                      </div>
                      <Button
                        size="sm"
                        className="bg-yellow-600 hover:bg-yellow-700"
                        onClick={() => setActiveView('reports')}
                      >
                        View Reports
                      </Button>
                    </div>
                  )}
                  {myPapers.filter(p => p.status === 'NOT_SUBMITTED' || p.status === 'CORRECTION_REQUIRED').length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-500" />
                      <p>All tasks completed! Great work.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* My Question Papers */}
            <Card>
              <CardHeader>
                <CardTitle>My Question Papers</CardTitle>
                <CardDescription>Overview of your submitted question papers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myPapers.map((paper) => (
                    <div key={paper.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50 rounded-lg gap-3">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{paper.moduleName}</p>
                        <p className="text-sm text-gray-600">Exam Date: {new Date(paper.examDate).toLocaleDateString()}</p>
                        {paper.submittedAt && (
                          <p className="text-xs text-gray-500 mt-1">
                            Submitted: {new Date(paper.submittedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={getStatusColor(paper.status)}>
                          {getStatusLabel(paper.status)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {activeView === 'upload' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Upload Question Papers</h2>
              <p className="text-gray-600">Submit question papers for scrutiny</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {myPapers.filter(p => p.status === 'NOT_SUBMITTED' || p.status === 'CORRECTION_REQUIRED').map((paper) => (
                <Card key={paper.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{paper.moduleName}</CardTitle>
                        <CardDescription>Exam Date: {new Date(paper.examDate).toLocaleDateString()}</CardDescription>
                      </div>
                      <Badge className={getStatusColor(paper.status)}>
                        {getStatusLabel(paper.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button className="bg-[#1e3a5f] hover:bg-[#2d4a6f]">
                          <Upload className="w-4 h-4 mr-2" />
                          {paper.status === 'CORRECTION_REQUIRED' ? 'Re-upload Corrected PDF' : 'Upload PDF'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[525px]">
                        <DialogHeader>
                          <DialogTitle>Upload Question Paper</DialogTitle>
                          <DialogDescription>
                            {paper.moduleName} - {new Date(paper.examDate).toLocaleDateString()}
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleUpload} className="space-y-4 mt-4">
                          <div className="space-y-2">
                            <Label htmlFor="pdfFile">Question Paper PDF</Label>
                            <Input
                              id="pdfFile"
                              type="file"
                              accept=".pdf"
                              onChange={handleFileSelect}
                              required
                            />
                            {selectedFile && (
                              <p className="text-sm text-green-600">✓ {selectedFile.name} selected</p>
                            )}
                          </div>

                          <div className="bg-blue-50 p-4 rounded-lg">
                            <h4 className="font-medium text-blue-900 mb-2">Guidelines:</h4>
                            <ul className="text-sm text-blue-800 space-y-1">
                              <li>• File must be in PDF format</li>
                              <li>• Maximum file size: 10 MB</li>
                              <li>• Ensure all questions are clearly visible</li>
                              <li>• Include marking scheme if applicable</li>
                            </ul>
                          </div>

                          <div className="flex justify-end gap-3 mt-6">
                            <Button type="button" variant="outline">
                              Cancel
                            </Button>
                            <Button type="submit" className="bg-[#1e3a5f] hover:bg-[#2d4a6f]">
                              Upload PDF
                            </Button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </Card>
              ))}
              {myPapers.filter(p => p.status === 'NOT_SUBMITTED' || p.status === 'CORRECTION_REQUIRED').length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <CheckCircle className="w-12 h-12 mx-auto text-green-500 mb-4" />
                    <p className="text-gray-600">All question papers have been submitted!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </>
        )}

        {activeView === 'reports' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Scrutiny Reports</h2>
              <p className="text-gray-600">View feedback and make necessary corrections</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {myPapers.filter(p => p.status === 'CORRECTION_REQUIRED').map((paper) => (
                <Card key={paper.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{paper.moduleName}</CardTitle>
                        <CardDescription>Scrutiny Report</CardDescription>
                      </div>
                      <Badge className={getStatusColor(paper.status)}>
                        {getStatusLabel(paper.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <h4 className="font-medium text-yellow-900 mb-2">Issues Identified:</h4>
                        <ul className="space-y-2">
                          <li className="flex items-start gap-2 text-sm text-yellow-800">
                            <Badge variant="destructive" className="mt-0.5">HIGH</Badge>
                            <span>Question 3: Ambiguous wording needs clarification</span>
                          </li>
                          <li className="flex items-start gap-2 text-sm text-yellow-800">
                            <Badge variant="outline" className="mt-0.5">MEDIUM</Badge>
                            <span>Question 5: Missing marks distribution</span>
                          </li>
                          <li className="flex items-start gap-2 text-sm text-yellow-800">
                            <Badge variant="outline" className="mt-0.5">LOW</Badge>
                            <span>Minor formatting inconsistency in header</span>
                          </li>
                        </ul>
                      </div>

                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h4 className="font-medium text-blue-900 mb-2">Recommendations:</h4>
                        <p className="text-sm text-blue-800">
                          Please revise the question paper addressing the issues mentioned above. 
                          Ensure all questions have clear marking schemes and follow the university format.
                        </p>
                      </div>

                      <div className="flex gap-3">
                        <Button className="bg-[#1e3a5f] hover:bg-[#2d4a6f]" onClick={() => setActiveView('upload')}>
                          <Upload className="w-4 h-4 mr-2" />
                          Upload Corrected Version
                        </Button>
                        <Button variant="outline">Download Original PDF</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {myPapers.filter(p => p.status === 'CORRECTION_REQUIRED').length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <FileCheck className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">No scrutiny reports available</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </>
        )}

        {activeView === 'submissions' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">My Submissions</h2>
              <p className="text-gray-600">Track all your question paper submissions</p>
            </div>

            <div className="space-y-6">
              {myPapers.map((paper) => (
                <Card key={paper.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{paper.moduleName}</CardTitle>
                        <CardDescription>Version {paper.version}</CardDescription>
                      </div>
                      <Badge className={getStatusColor(paper.status)}>
                        {getStatusLabel(paper.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Exam Date</p>
                          <p className="font-medium">{new Date(paper.examDate).toLocaleDateString()}</p>
                        </div>
                        {paper.submittedAt && (
                          <div>
                            <p className="text-sm text-gray-600">Submitted On</p>
                            <p className="font-medium">{new Date(paper.submittedAt).toLocaleDateString()}</p>
                          </div>
                        )}
                      </div>

                      {/* Progress Timeline */}
                      <div className="space-y-3">
                        <p className="text-sm font-medium text-gray-700">Progress Timeline</p>
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${paper.status !== 'NOT_SUBMITTED' ? 'bg-green-500' : 'bg-gray-300'}`} />
                            <span className="text-sm">Submitted</span>
                          </div>
                          <div className="flex items-center gap-3 ml-1.5">
                            <div className={`w-px h-4 ${paper.status === 'UNDER_SCRUTINY' || paper.status === 'CORRECTION_REQUIRED' || paper.status === 'APPROVED' ? 'bg-green-500' : 'bg-gray-300'}`} />
                          </div>
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${paper.status === 'UNDER_SCRUTINY' || paper.status === 'CORRECTION_REQUIRED' || paper.status === 'APPROVED' ? 'bg-green-500' : 'bg-gray-300'}`} />
                            <span className="text-sm">Under Scrutiny</span>
                          </div>
                          <div className="flex items-center gap-3 ml-1.5">
                            <div className={`w-px h-4 ${paper.status === 'APPROVED' || paper.status === 'SENT_FOR_PRINTING' ? 'bg-green-500' : 'bg-gray-300'}`} />
                          </div>
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${paper.status === 'APPROVED' || paper.status === 'SENT_FOR_PRINTING' ? 'bg-green-500' : 'bg-gray-300'}`} />
                            <span className="text-sm">Approved</span>
                          </div>
                        </div>
                      </div>

                      {paper.pdfUrl && (
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-2" />
                          View Submitted PDF
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
