import { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { StatsCard } from '../components/StatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { BookOpen, Users, FileText, TrendingUp, LayoutDashboard, Settings, Plus } from 'lucide-react';
import { mockModules, mockUsers, mockActivities, getStatusLabel } from '../data/mockData';
import { toast } from 'sonner';

export function HODDashboard() {
  const [activeView, setActiveView] = useState('dashboard');
  const [isCreateModuleOpen, setIsCreateModuleOpen] = useState(false);

  const sidebarItems = [
    { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', active: activeView === 'dashboard', onClick: () => setActiveView('dashboard') },
    { icon: <BookOpen className="w-5 h-5" />, label: 'Modules', active: activeView === 'modules', onClick: () => setActiveView('modules') },
    { icon: <Users className="w-5 h-5" />, label: 'Faculty', active: activeView === 'faculty', onClick: () => setActiveView('faculty') },
    { icon: <Settings className="w-5 h-5" />, label: 'Settings', active: activeView === 'settings', onClick: () => setActiveView('settings') },
  ];

  const handleCreateModule = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Module created successfully!');
    setIsCreateModuleOpen(false);
  };

  return (
    <DashboardLayout
      role="Head of Department"
      userName="Dr. John Smith"
      sidebarItems={sidebarItems}
    >
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        {activeView === 'dashboard' && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <StatsCard
                title="Total Modules"
                value={mockModules.length}
                icon={BookOpen}
                trend="+2 this semester"
                trendUp={true}
                bgColor="bg-blue-500"
              />
              <StatsCard
                title="Active Faculty"
                value={mockUsers.filter(u => u.role === 'FACULTY').length}
                icon={Users}
                bgColor="bg-green-500"
              />
              <StatsCard
                title="Coordinators"
                value={mockUsers.filter(u => u.role === 'MODULE_COORDINATOR' || u.role === 'EXAM_COORDINATOR').length}
                icon={Users}
                bgColor="bg-purple-500"
              />
              <StatsCard
                title="Scrutinizers"
                value={mockUsers.filter(u => u.role === 'SCRUTINIZER').length}
                icon={Users}
                bgColor="bg-orange-500"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Recent Modules */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Modules</CardTitle>
                  <CardDescription>Recently created course modules</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockModules.slice(0, 4).map((module) => (
                      <div key={module.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{module.name}</p>
                          <p className="text-sm text-gray-600">{module.code} • Semester {module.semester}</p>
                        </div>
                        <Badge variant="outline">{module.credits} Credits</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activities */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activities</CardTitle>
                  <CardDescription>Latest system activities</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockActivities.map((activity) => (
                      <div key={activity.id} className="flex gap-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                          <p className="text-xs text-gray-600">{activity.description}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(activity.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Module Assignments Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Module Coordinator Assignments</CardTitle>
                <CardDescription>Overview of coordinator assignments per module</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Module Code</TableHead>
                      <TableHead>Module Name</TableHead>
                      <TableHead>Module Coordinator</TableHead>
                      <TableHead>Exam Coordinator</TableHead>
                      <TableHead>Semester</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockModules.map((module) => {
                      const moduleCoord = mockUsers.find(u => u.id === module.moduleCoordinatorId);
                      const examCoord = mockUsers.find(u => u.id === module.examCoordinatorId);
                      return (
                        <TableRow key={module.id}>
                          <TableCell className="font-medium">{module.code}</TableCell>
                          <TableCell>{module.name}</TableCell>
                          <TableCell>{moduleCoord?.name || 'Not Assigned'}</TableCell>
                          <TableCell>{examCoord?.name || 'Not Assigned'}</TableCell>
                          <TableCell>Semester {module.semester}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}

        {activeView === 'modules' && (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Module Management</h2>
                <p className="text-gray-600">Create and manage course modules</p>
              </div>
              <Dialog open={isCreateModuleOpen} onOpenChange={setIsCreateModuleOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-[#1e3a5f] hover:bg-[#2d4a6f]">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Module
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[525px]">
                  <DialogHeader>
                    <DialogTitle>Create New Module</DialogTitle>
                    <DialogDescription>
                      Add a new course module and assign coordinators
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateModule} className="space-y-4 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="moduleCode">Module Code</Label>
                        <Input id="moduleCode" placeholder="CS105" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="credits">Credits</Label>
                        <Input id="credits" type="number" placeholder="4" required />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="moduleName">Module Name</Label>
                      <Input id="moduleName" placeholder="Software Engineering" required />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="semester">Semester</Label>
                        <Select>
                          <SelectTrigger id="semester">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">Semester 1</SelectItem>
                            <SelectItem value="2">Semester 2</SelectItem>
                            <SelectItem value="3">Semester 3</SelectItem>
                            <SelectItem value="4">Semester 4</SelectItem>
                            <SelectItem value="5">Semester 5</SelectItem>
                            <SelectItem value="6">Semester 6</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="year">Academic Year</Label>
                        <Input id="year" type="number" placeholder="2026" required />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="moduleCoord">Module Coordinator</Label>
                      <Select>
                        <SelectTrigger id="moduleCoord">
                          <SelectValue placeholder="Select coordinator" />
                        </SelectTrigger>
                        <SelectContent>
                          {mockUsers
                            .filter(u => u.role === 'MODULE_COORDINATOR')
                            .map(user => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="examCoord">Exam Coordinator</Label>
                      <Select>
                        <SelectTrigger id="examCoord">
                          <SelectValue placeholder="Select coordinator" />
                        </SelectTrigger>
                        <SelectContent>
                          {mockUsers
                            .filter(u => u.role === 'EXAM_COORDINATOR')
                            .map(user => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                      <Button type="button" variant="outline" onClick={() => setIsCreateModuleOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" className="bg-[#1e3a5f] hover:bg-[#2d4a6f]">
                        Create Module
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {mockModules.map((module) => {
                const moduleCoord = mockUsers.find(u => u.id === module.moduleCoordinatorId);
                const examCoord = mockUsers.find(u => u.id === module.examCoordinatorId);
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
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Semester:</span>
                          <span className="font-medium">Semester {module.semester}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Academic Year:</span>
                          <span className="font-medium">{module.year}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Module Coordinator:</span>
                          <span className="font-medium">{moduleCoord?.name}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Exam Coordinator:</span>
                          <span className="font-medium">{examCoord?.name}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </>
        )}

        {activeView === 'faculty' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Faculty Management</h2>
              <p className="text-gray-600">View and manage faculty members</p>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Department</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {user.role.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell>{user.department}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
