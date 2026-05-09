import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUserProducts, useUserRevenue } from '@/data/userProducts';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Building2, Save, CheckCircle, Plus, Trash2, Pencil, TrendingUp, Package, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const CATEGORIES = ['Electronics', 'Food & Beverage', 'Fashion', 'Health', 'Sports', 'Home', 'Other'];
const REGIONS = ['North', 'South', 'East', 'West', 'Pan-India'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const INDUSTRIES = ['Electronics', 'FMCG', 'Fashion', 'Technology', 'Healthcare', 'Finance', 'Other'];

export default function AdminCompanyEdit() {
  const { user, allUsers } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState('');
  const { products, addProduct, updateProduct, deleteProduct, refetch: refetchProducts } = useUserProducts(selectedUserId || undefined);
  const { revenue, addMonth, deleteMonth, refetch: refetchRevenue } = useUserRevenue(selectedUserId || undefined);

  // Company profile state
  const [companyInfo, setCompanyInfo] = useState({ name: '', industry: '', country: '', employees: '', annualRevenue: '' });
  const [saved, setSaved] = useState(false);

  // Add product dialog
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ productName: '', category: '', price: '', cost: '', unitsSold: '', marketingSpend: '', rating: '', region: '' });

  // Edit product dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ id: '', productName: '', category: '', price: '', cost: '', unitsSold: '', marketingSpend: '', rating: '', region: '' });

  // Revenue
  const [newMonth, setNewMonth] = useState('');
  const [newRevenue, setNewRevenue] = useState('');

  const nonAdminUsers = allUsers.filter(u => u.role !== 'admin');

  // Load profile when user changes
  useEffect(() => {
    if (!selectedUserId) return;
    supabase.from('profiles').select('*').eq('id', selectedUserId).single().then(({ data }) => {
      if (data) {
        setCompanyInfo({
          name: data.company_name || '',
          industry: data.industry || '',
          country: data.country || '',
          employees: data.employees || '',
          annualRevenue: data.annual_revenue || '',
        });
      }
    });
  }, [selectedUserId]);

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;
    await supabase.from('profiles').update({
      company_name: companyInfo.name,
      industry: companyInfo.industry,
      country: companyInfo.country,
      employees: companyInfo.employees,
      annual_revenue: companyInfo.annualRevenue,
    }).eq('id', selectedUserId);
    setSaved(true);
    toast.success('Company info updated!');
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    await addProduct({
      productName: addForm.productName, category: addForm.category,
      price: Number(addForm.price), cost: Number(addForm.cost),
      unitsSold: Number(addForm.unitsSold), marketingSpend: Number(addForm.marketingSpend),
      rating: addForm.rating ? Number(addForm.rating) : null, region: addForm.region,
    });
    setAddForm({ productName: '', category: '', price: '', cost: '', unitsSold: '', marketingSpend: '', rating: '', region: '' });
    setAddOpen(false);
    toast.success('Product added!');
  };

  const handleEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProduct(editForm.id, {
      productName: editForm.productName, category: editForm.category,
      price: Number(editForm.price), cost: Number(editForm.cost),
      unitsSold: Number(editForm.unitsSold), marketingSpend: Number(editForm.marketingSpend),
      rating: editForm.rating ? Number(editForm.rating) : null, region: editForm.region,
    });
    setEditOpen(false);
    toast.success('Product updated!');
  };

  const openEditProduct = (p: typeof products[0]) => {
    setEditForm({
      id: p.id, productName: p.productName, category: p.category,
      price: String(p.price), cost: String(p.cost), unitsSold: String(p.unitsSold),
      marketingSpend: String(p.marketingSpend), rating: p.rating ? String(p.rating) : '', region: p.region,
    });
    setEditOpen(true);
  };

  const handleAddRevenue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMonth || !newRevenue) return;
    await addMonth(newMonth, Number(newRevenue));
    setNewMonth('');
    setNewRevenue('');
    toast.success('Revenue entry added!');
  };

  if (user?.role !== 'admin') return <p>Access denied</p>;

  const selectedUser = allUsers.find(u => u.id === selectedUserId);

  const productFormFields = (form: typeof addForm, setForm: (f: typeof addForm) => void) => (
    <>
      <div className="space-y-1"><Label>Product Name</Label><Input value={form.productName} onChange={e => setForm({ ...form, productName: e.target.value })} required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Category</Label>
          <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
            <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>Region</Label>
          <Select value={form.region} onValueChange={v => setForm({ ...form, region: v })}>
            <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>{REGIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1"><Label>Price (₹)</Label><Input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required /></div>
        <div className="space-y-1"><Label>Cost (₹)</Label><Input type="number" value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} required /></div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1"><Label>Units Sold</Label><Input type="number" value={form.unitsSold} onChange={e => setForm({ ...form, unitsSold: e.target.value })} required /></div>
        <div className="space-y-1"><Label>Marketing ₹</Label><Input type="number" value={form.marketingSpend} onChange={e => setForm({ ...form, marketingSpend: e.target.value })} /></div>
        <div className="space-y-1"><Label>Rating (1-5)</Label><Input type="number" min="1" max="5" step="0.1" value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })} /></div>
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold">Manage Company Data</h1>
        <p className="text-muted-foreground">Select a user to edit their company profile, products, and revenue</p>
      </div>

      {/* User selector */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Select User</CardTitle>
              <CardDescription>Choose which user's data to manage</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Select value={selectedUserId} onValueChange={setSelectedUserId}>
            <SelectTrigger><SelectValue placeholder="Select a user..." /></SelectTrigger>
            <SelectContent>
              {allUsers.map(u => (
                <SelectItem key={u.id} value={u.id}>
                  {u.name} ({u.email}) — <span className="text-muted-foreground">{u.companyName || 'No company'}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedUserId && (
        <>
          {/* Company Profile */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Company Details — {selectedUser?.name}</CardTitle>
                    <CardDescription>Edit company profile for this user</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveCompany} className="space-y-4">
                  <div className="space-y-2"><Label>Company Name</Label><Input value={companyInfo.name} onChange={e => setCompanyInfo({ ...companyInfo, name: e.target.value })} /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Industry</Label>
                      <Select value={companyInfo.industry} onValueChange={v => setCompanyInfo({ ...companyInfo, industry: v })}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>{INDUSTRIES.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2"><Label>Country</Label><Input value={companyInfo.country} onChange={e => setCompanyInfo({ ...companyInfo, country: e.target.value })} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>Employees</Label><Input type="number" value={companyInfo.employees} onChange={e => setCompanyInfo({ ...companyInfo, employees: e.target.value })} /></div>
                    <div className="space-y-2"><Label>Annual Revenue (₹)</Label><Input type="number" value={companyInfo.annualRevenue} onChange={e => setCompanyInfo({ ...companyInfo, annualRevenue: e.target.value })} /></div>
                  </div>
                  <Button type="submit" className="w-full gradient-primary text-primary-foreground">
                    {saved ? <><CheckCircle className="mr-2 h-4 w-4" /> Saved!</> : <><Save className="mr-2 h-4 w-4" /> Save Company Info</>}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* Products */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Package className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <CardTitle>Products ({products.length})</CardTitle>
                    <CardDescription>Manage products for {selectedUser?.name}</CardDescription>
                  </div>
                </div>
                <Button onClick={() => setAddOpen(true)} size="sm" className="gradient-primary text-primary-foreground">
                  <Plus className="mr-2 h-4 w-4" /> Add Product
                </Button>
              </CardHeader>
              <CardContent>
                {products.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No products yet.</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Cost</TableHead>
                        <TableHead>Units</TableHead>
                        <TableHead>Revenue</TableHead>
                        <TableHead>Profit</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Region</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {products.map(p => (
                        <TableRow key={p.id}>
                          <TableCell className="font-medium">{p.productName}</TableCell>
                          <TableCell><Badge variant="secondary">{p.category}</Badge></TableCell>
                          <TableCell>₹{p.price.toLocaleString()}</TableCell>
                          <TableCell>₹{p.cost.toLocaleString()}</TableCell>
                          <TableCell>{p.unitsSold}</TableCell>
                          <TableCell>₹{p.revenue.toLocaleString()}</TableCell>
                          <TableCell className={p.profit >= 0 ? 'text-accent' : 'text-destructive'}>₹{p.profit.toLocaleString()}</TableCell>
                          <TableCell>{p.rating ? `${p.rating}⭐` : '—'}</TableCell>
                          <TableCell>{p.region}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" onClick={() => openEditProduct(p)}>
                                <Pencil className="h-4 w-4 text-primary" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={async () => { await deleteProduct(p.id); toast.info('Product deleted'); }}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Revenue */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <CardTitle>Monthly Revenue</CardTitle>
                    <CardDescription>Manage revenue entries for {selectedUser?.name}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={handleAddRevenue} className="flex gap-3 items-end">
                  <div className="space-y-1 flex-1">
                    <Label>Month</Label>
                    <Select value={newMonth} onValueChange={setNewMonth}>
                      <SelectTrigger><SelectValue placeholder="Select month" /></SelectTrigger>
                      <SelectContent>{MONTHS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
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
                  <p className="text-sm text-muted-foreground text-center py-4">No revenue data yet.</p>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Add Product Dialog */}
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Add Product for {selectedUser?.name}</DialogTitle></DialogHeader>
              <form onSubmit={handleAddProduct} className="space-y-3">
                {productFormFields(addForm, setAddForm)}
                <Button type="submit" className="w-full gradient-primary text-primary-foreground">Add Product</Button>
              </form>
            </DialogContent>
          </Dialog>

          {/* Edit Product Dialog */}
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Edit Product</DialogTitle></DialogHeader>
              <form onSubmit={handleEditProduct} className="space-y-3">
                {productFormFields(editForm, setEditForm as any)}
                <Button type="submit" className="w-full gradient-primary text-primary-foreground">Save Changes</Button>
              </form>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
