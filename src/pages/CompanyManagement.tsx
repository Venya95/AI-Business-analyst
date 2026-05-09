import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRevenue } from '@/data/userProducts';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Building2, Save, CheckCircle, Plus, Trash2, TrendingUp, Download } from 'lucide-react';
import { exportToExcel } from '@/lib/exportExcel';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import ExcelUpload from '@/components/ExcelUpload';

interface CompanyInfo {
  name: string;
  industry: string;
  country: string;
  employees: string;
  annualRevenue: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function CompanyManagement() {
  const { user } = useAuth();
  const { revenue, addMonth, deleteMonth } = useUserRevenue(user?.id);

  const [info, setInfo] = useState<CompanyInfo>({
    name: user?.companyName || '', industry: user?.industry || '', country: '', employees: '', annualRevenue: '',
  });
  const [saved, setSaved] = useState(false);
  const [newMonth, setNewMonth] = useState('');
  const [newRevenue, setNewRevenue] = useState('');

  // Load profile data
  useEffect(() => {
    if (!user?.id) return;
    supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
      if (data) {
        setInfo({
          name: data.company_name || '',
          industry: data.industry || '',
          country: data.country || '',
          employees: data.employees || '',
          annualRevenue: data.annual_revenue || '',
        });
      }
    });
  }, [user?.id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    await supabase.from('profiles').update({
      company_name: info.name,
      industry: info.industry,
      country: info.country,
      employees: info.employees,
      annual_revenue: info.annualRevenue,
    }).eq('id', user.id);
    setSaved(true);
    toast.success('Company information saved!');
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAddRevenue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMonth || !newRevenue) return;
    await addMonth(newMonth, Number(newRevenue));
    setNewMonth('');
    setNewRevenue('');
    toast.success('Monthly revenue added!');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold">Company Profile</h1>
        <p className="text-muted-foreground">Manage your company information and past revenue data</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg gradient-primary flex items-center justify-center">
                <Building2 className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <CardTitle>Company Details</CardTitle>
                <CardDescription>This data is used for AI analytics and reports</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label>Company Name</Label>
                <Input value={info.name} onChange={e => setInfo({ ...info, name: e.target.value })} placeholder="e.g. Acme Corp" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Industry</Label>
                  <Select value={info.industry} onValueChange={v => setInfo({ ...info, industry: v })}>
                    <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                    <SelectContent>
                      {['Electronics', 'FMCG', 'Fashion', 'Technology', 'Healthcare', 'Finance', 'Other'].map(i => (
                        <SelectItem key={i} value={i}>{i}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Country</Label>
                  <Input value={info.country} onChange={e => setInfo({ ...info, country: e.target.value })} placeholder="e.g. India" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Number of Employees</Label>
                  <Input type="number" value={info.employees} onChange={e => setInfo({ ...info, employees: e.target.value })} placeholder="e.g. 150" />
                </div>
                <div className="space-y-2">
                  <Label>Annual Revenue (₹)</Label>
                  <Input type="number" value={info.annualRevenue} onChange={e => setInfo({ ...info, annualRevenue: e.target.value })} placeholder="e.g. 5000000" />
                </div>
              </div>
              <Button type="submit" className="w-full gradient-primary text-primary-foreground">
                {saved ? <><CheckCircle className="mr-2 h-4 w-4" /> Saved!</> : <><Save className="mr-2 h-4 w-4" /> Save Company Info</>}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-accent" />
              </div>
              <div>
                <CardTitle>Past Monthly Revenue</CardTitle>
                <CardDescription>Add your past revenue data so graphs and forecasts can be generated</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAddRevenue} className="flex gap-3 items-end">
              <div className="space-y-1 flex-1">
                <Label>Month</Label>
                <Select value={newMonth} onValueChange={setNewMonth}>
                  <SelectTrigger><SelectValue placeholder="Select month" /></SelectTrigger>
                  <SelectContent>
                    {MONTHS.map(m => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 flex-1">
                <Label>Revenue (₹)</Label>
                <Input type="number" value={newRevenue} onChange={e => setNewRevenue(e.target.value)} placeholder="e.g. 500000" />
              </div>
              <Button type="submit" size="icon" className="gradient-primary text-primary-foreground h-10 w-10">
                <Plus className="h-4 w-4" />
              </Button>
            </form>

            {revenue.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => {
                exportToExcel(revenue.map(r => ({ month: r.month, revenue: r.revenue })), `${info.name || 'company'}_revenue`);
                toast.success('Revenue Excel downloaded!');
              }}>
                <Download className="mr-2 h-4 w-4" /> Download Revenue Excel
              </Button>
            )}

            {revenue.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead>Revenue (₹)</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {revenue.map(r => (
                    <TableRow key={r.month}>
                      <TableCell className="font-medium">{r.month}</TableCell>
                      <TableCell>₹{r.revenue.toLocaleString()}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" onClick={async () => { await deleteMonth(r.month); toast.info('Removed'); }}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No revenue data yet. Add monthly revenue to enable forecasts and charts.</p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <ExcelUpload
        type="revenue"
        onImport={async (data) => {
          for (const row of data) {
            await addMonth(String(row.month || ''), Number(row.revenue) || 0);
          }
        }}
      />
    </div>
  );
}
