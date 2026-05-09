import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { Users, Building2, Package, TrendingUp, TrendingDown, Trash2, UserPlus, Download, Pencil } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { motion } from 'framer-motion';
import { exportToExcel } from '@/lib/exportExcel';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

const COLORS = ['hsl(217,91%,53%)', 'hsl(142,71%,45%)', 'hsl(25,95%,53%)', 'hsl(262,83%,58%)', 'hsl(340,75%,55%)', 'hsl(180,60%,45%)'];

interface UserCompanyData {
  userId: string;
  name: string;
  email: string;
  role: string;
  companyName: string;
  industry: string;
  productCount: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  profitMargin: number;
}

export default function AdminDashboard() {
  const { allUsers, deleteUser, user, register, refreshUsers } = useAuth();
  const navigate = useNavigate();

  const [showAddUser, setShowAddUser] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newIndustry, setNewIndustry] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'user'>('user');
  const [submitting, setSubmitting] = useState(false);

  const [companyData, setCompanyData] = useState<UserCompanyData[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Fetch all products grouped by user
  useEffect(() => {
    if (user?.role !== 'admin') return;
    fetchAllCompanyData();
  }, [user?.role, allUsers]);

  const fetchAllCompanyData = async () => {
    setLoadingData(true);
    const { data: allProducts } = await supabase.from('products').select('*');
    
    const userDataMap = new Map<string, UserCompanyData>();

    // Initialize from allUsers
    allUsers.forEach(u => {
      userDataMap.set(u.id, {
        userId: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        companyName: u.companyName || '—',
        industry: u.industry || '—',
        productCount: 0,
        totalRevenue: 0,
        totalCost: 0,
        totalProfit: 0,
        profitMargin: 0,
      });
    });

    // Aggregate product data
    if (allProducts) {
      allProducts.forEach(p => {
        const entry = userDataMap.get(p.user_id);
        if (entry) {
          entry.productCount += 1;
          const revenue = Number(p.revenue) || Number(p.price) * p.units_sold;
          const cost = Number(p.cost) * p.units_sold;
          entry.totalRevenue += revenue;
          entry.totalCost += cost;
          entry.totalProfit += revenue - cost;
        }
      });
    }

    // Calculate margins
    userDataMap.forEach(entry => {
      entry.profitMargin = entry.totalRevenue > 0 
        ? Math.round((entry.totalProfit / entry.totalRevenue) * 100) 
        : 0;
    });

    setCompanyData(Array.from(userDataMap.values()));
    setLoadingData(false);
  };

  const nonAdminUsers = companyData.filter(u => u.role !== 'admin');
  const totalRevenue = companyData.reduce((s, c) => s + c.totalRevenue, 0);
  const totalCost = companyData.reduce((s, c) => s + c.totalCost, 0);
  const totalLoss = companyData.filter(c => c.totalProfit < 0).reduce((s, c) => s + Math.abs(c.totalProfit), 0);
  const totalProducts = companyData.reduce((s, c) => s + c.productCount, 0);

  const revenueByCompany = companyData
    .filter(c => c.totalRevenue > 0)
    .map(c => ({ name: c.companyName.split(' ')[0] || c.name.split(' ')[0], revenue: Math.round(c.totalRevenue / 100000 * 10) / 10 }));

  const industryMap = new Map<string, number>();
  companyData.forEach(c => {
    if (c.industry && c.industry !== '—') {
      industryMap.set(c.industry, (industryMap.get(c.industry) || 0) + c.totalRevenue);
    }
  });
  const industryData = Array.from(industryMap.entries()).map(([name, value]) => ({ name, value }));

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setSubmitting(true);
    const result = await register(newName, newEmail, newPassword, newRole, newCompany, newIndustry);
    if (result.success) {
      toast.success(`${newRole === 'admin' ? 'Admin' : 'User'} "${newName}" created`);
      setNewName(''); setNewEmail(''); setNewPassword(''); setNewRole('user'); setNewCompany(''); setNewIndustry('');
      setShowAddUser(false);
      await refreshUsers();
      await fetchAllCompanyData();
    } else {
      toast.error(result.error || 'Failed to create user');
    }
    setSubmitting(false);
  };

  const handleExportCompanies = () => {
    const data = companyData.map(c => ({
      Name: c.name, Email: c.email, Company: c.companyName, Industry: c.industry,
      Products: c.productCount, 'Revenue (₹)': c.totalRevenue, 'Cost (₹)': c.totalCost,
      'Profit (₹)': c.totalProfit, 'Margin (%)': c.profitMargin,
    }));
    exportToExcel(data, 'all-companies-data');
    toast.success('Company data exported');
  };

  const handleExportUsers = () => {
    const data = allUsers.map(u => ({
      Name: u.name, Email: u.email, Role: u.role, Company: u.companyName || '—',
    }));
    exportToExcel(data, 'all-users');
    toast.success('User data exported');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Real-time overview of all registered companies & users</p>
        </div>
        <Button onClick={() => setShowAddUser(!showAddUser)} variant="outline">
          <UserPlus className="mr-2 h-4 w-4" /> Add User
        </Button>
      </div>

      {showAddUser && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
          <Card>
            <CardHeader><CardTitle className="text-lg">Create New User</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleAddUser} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1"><Label>Name</Label><Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Full Name" required /></div>
                <div className="space-y-1"><Label>Email</Label><Input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="email@co.com" required /></div>
                <div className="space-y-1"><Label>Password</Label><Input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min 6 chars" required /></div>
                <div className="space-y-1"><Label>Company</Label><Input value={newCompany} onChange={e => setNewCompany(e.target.value)} placeholder="Company Name" /></div>
                <div className="space-y-1"><Label>Industry</Label><Input value={newIndustry} onChange={e => setNewIndustry(e.target.value)} placeholder="Industry" /></div>
                <div className="space-y-1">
                  <Label>Role</Label>
                  <Select value={newRole} onValueChange={(v: 'admin' | 'user') => setNewRole(v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Creating...' : 'Create'}</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total Users" value={String(allUsers.length)} icon={Users} />
        <StatCard title="Companies" value={String(nonAdminUsers.length)} icon={Building2} />
        <StatCard title="Products" value={String(totalProducts)} icon={Package} />
        <StatCard title="Revenue" value={`₹${(totalRevenue / 100000).toFixed(1)}L`} icon={TrendingUp} trend={totalRevenue > 0 ? 'Live' : '—'} trendUp />
        <StatCard title="Total Loss" value={`₹${(totalLoss / 100000).toFixed(1)}L`} icon={TrendingDown} trend={totalLoss > 0 ? 'Live' : '—'} trendUp={false} />
      </div>

      {revenueByCompany.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader><CardTitle className="text-lg">Revenue by Company (₹ Lakhs)</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={revenueByCompany}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
          {industryData.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card>
                <CardHeader><CardTitle className="text-lg">Industry Performance</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={industryData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name }) => name}>
                        {industryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v: number) => `₹${(v / 100000).toFixed(1)}L`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      )}

      {/* All Users table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">All Users</CardTitle>
          <Button variant="outline" size="sm" onClick={handleExportUsers}>
            <Download className="mr-2 h-4 w-4" /> Export Excel
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allUsers.map(u => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell><Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>{u.role}</Badge></TableCell>
                  <TableCell>{u.companyName || '—'}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => navigate('/admin-edit')} title="Edit user data">
                        <Pencil className="h-4 w-4 text-primary" />
                      </Button>
                      {u.id !== user?.id && (
                        <Button variant="ghost" size="icon" onClick={() => deleteUser(u.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Company Performance table (real data) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Company Performance (All Users)</CardTitle>
          <Button variant="outline" size="sm" onClick={handleExportCompanies}>
            <Download className="mr-2 h-4 w-4" /> Export Excel
          </Button>
        </CardHeader>
        <CardContent>
          {loadingData ? (
            <p className="text-sm text-muted-foreground text-center py-4">Loading data...</p>
          ) : companyData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No registered users yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Products</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Profit</TableHead>
                  <TableHead>Margin</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companyData.map(c => (
                  <TableRow key={c.userId}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>{c.companyName}</TableCell>
                    <TableCell>{c.industry}</TableCell>
                    <TableCell>{c.productCount}</TableCell>
                    <TableCell>₹{(c.totalRevenue / 100000).toFixed(1)}L</TableCell>
                    <TableCell className={c.totalProfit >= 0 ? 'text-accent' : 'text-destructive'}>
                      ₹{(c.totalProfit / 100000).toFixed(1)}L
                    </TableCell>
                    <TableCell>{c.profitMargin}%</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => navigate('/admin-edit')} title="Edit this company's data">
                        <Pencil className="h-4 w-4 text-primary" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
