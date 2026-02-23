import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { GraduationCap } from 'lucide-react';
import type { UserRole } from '../data/mockData';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('FACULTY');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mock login - redirect based on role
    const routes: Record<UserRole, string> = {
      HOD: '/hod',
      EXAM_COORDINATOR: '/exam-coordinator',
      MODULE_COORDINATOR: '/module-coordinator',
      SCRUTINIZER: '/scrutinizer',
      FACULTY: '/faculty',
    };

    navigate(routes[role]);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navbar */}
      <nav className="bg-[#1e3a5f] text-white px-6 py-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-8 h-8" />
            <div>
              <h1 className="font-bold text-xl">Internal Examination Scrutiny System</h1>
              <p className="text-sm text-blue-200">Academic Excellence Through Quality Assurance</p>
            </div>
          </div>
        </div>
      </nav>

      {/* Login Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Sign In</CardTitle>
            <CardDescription>
              Enter your credentials to access the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
                  <SelectTrigger id="role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="HOD">HOD</SelectItem>
                    <SelectItem value="EXAM_COORDINATOR">Exam Coordinator</SelectItem>
                    <SelectItem value="MODULE_COORDINATOR">Module Coordinator</SelectItem>
                    <SelectItem value="SCRUTINIZER">Scrutinizer</SelectItem>
                    <SelectItem value="FACULTY">Normal Faculty</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full bg-[#1e3a5f] hover:bg-[#2d4a6f]">
                Sign In
              </Button>

              <div className="text-sm text-gray-500 text-center mt-4">
                <p className="mb-2">Demo credentials (any password works):</p>
                <div className="space-y-1 text-xs">
                  <p>HOD: hod@university.edu</p>
                  <p>Exam Coordinator: examcoord@university.edu</p>
                  <p>Module Coordinator: modulecoord@university.edu</p>
                  <p>Scrutinizer: scrutinizer@university.edu</p>
                  <p>Faculty: faculty@university.edu</p>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
