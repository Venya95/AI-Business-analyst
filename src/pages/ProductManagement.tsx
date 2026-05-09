import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUserProducts } from '@/data/userProducts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Package, Plus, Trash2, Pencil, Download } from 'lucide-react';
import { exportToExcel } from '@/lib/exportExcel';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import ExcelUpload from '@/components/ExcelUpload';

const CATEGORIES = ['Electronics', 'Food & Beverage', 'Fashion', 'Health', 'Sports', 'Home', 'Other'];
const REGIONS = ['North', 'South', 'East', 'West', 'Pan-India'];

export default function ProductManagement() {
  const { user } = useAuth();
  const { products, addProduct, updateProduct, deleteProduct } = useUserProducts(user?.id);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    productName: '', category: '', price: '', cost: '', unitsSold: '',
    marketingSpend: '', rating: '', region: '',
  });

  // Edit state
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    id: '', productName: '', category: '', price: '', cost: '', unitsSold: '',
    marketingSpend: '', rating: '', region: '',
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await addProduct({
      productName: form.productName,
      category: form.category,
      price: Number(form.price),
      cost: Number(form.cost),
      unitsSold: Number(form.unitsSold),
      marketingSpend: Number(form.marketingSpend),
      rating: form.rating ? Number(form.rating) : null,
      region: form.region,
    });
    setForm({ productName: '', category: '', price: '', cost: '', unitsSold: '', marketingSpend: '', rating: '', region: '' });
    setOpen(false);
    setSubmitting(false);
    toast.success('Product added successfully!');
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await updateProduct(editForm.id, {
      productName: editForm.productName,
      category: editForm.category,
      price: Number(editForm.price),
      cost: Number(editForm.cost),
      unitsSold: Number(editForm.unitsSold),
      marketingSpend: Number(editForm.marketingSpend),
      rating: editForm.rating ? Number(editForm.rating) : null,
      region: editForm.region,
    });
    setEditOpen(false);
    setSubmitting(false);
    toast.success('Product updated!');
  };

  const openEdit = (p: typeof products[0]) => {
    setEditForm({
      id: p.id, productName: p.productName, category: p.category,
      price: String(p.price), cost: String(p.cost), unitsSold: String(p.unitsSold),
      marketingSpend: String(p.marketingSpend), rating: p.rating ? String(p.rating) : '', region: p.region,
    });
    setEditOpen(true);
  };

  const productFormFields = (f: typeof form, setF: (v: typeof form) => void) => (
    <>
      <div className="space-y-1"><Label>Product Name</Label><Input value={f.productName} onChange={e => setF({ ...f, productName: e.target.value })} required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Category</Label>
          <Select value={f.category} onValueChange={v => setF({ ...f, category: v })}>
            <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>Region</Label>
          <Select value={f.region} onValueChange={v => setF({ ...f, region: v })}>
            <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>{REGIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1"><Label>Price (₹)</Label><Input type="number" value={f.price} onChange={e => setF({ ...f, price: e.target.value })} required /></div>
        <div className="space-y-1"><Label>Cost (₹)</Label><Input type="number" value={f.cost} onChange={e => setF({ ...f, cost: e.target.value })} required /></div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1"><Label>Units Sold</Label><Input type="number" value={f.unitsSold} onChange={e => setF({ ...f, unitsSold: e.target.value })} required /></div>
        <div className="space-y-1"><Label>Marketing ₹</Label><Input type="number" value={f.marketingSpend} onChange={e => setF({ ...f, marketingSpend: e.target.value })} /></div>
        <div className="space-y-1"><Label>Rating (1-5)</Label><Input type="number" min="1" max="5" step="0.1" value={f.rating} onChange={e => setF({ ...f, rating: e.target.value })} /></div>
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Product Management</h1>
          <p className="text-muted-foreground">Add and manage your products</p>
        </div>
        <div className="flex gap-2">
          {products.length > 0 && (
            <Button variant="outline" onClick={() => {
              const data = products.map(p => ({
                product_name: p.productName, category: p.category, price: p.price, cost: p.cost,
                units_sold: p.unitsSold, revenue: p.revenue, profit: p.profit,
                marketing_spend: p.marketingSpend, rating: p.rating, region: p.region,
              }));
              exportToExcel(data, `${user?.companyName || 'products'}_data`);
              toast.success('Excel downloaded!');
            }}>
              <Download className="mr-2 h-4 w-4" /> Download Excel
            </Button>
          )}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gradient-primary text-primary-foreground"><Plus className="mr-2 h-4 w-4" /> Add Product</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Add New Product</DialogTitle></DialogHeader>
            <form onSubmit={handleAdd} className="space-y-3">
              {productFormFields(form, setForm)}
              <Button type="submit" className="w-full gradient-primary text-primary-foreground" disabled={submitting}>
                {submitting ? 'Adding...' : 'Add Product'}
              </Button>
            </form>
          </DialogContent>
          </Dialog>
        </div>
      </div>

      <ExcelUpload
        type="products"
        onImport={async (data) => {
          for (const row of data) {
            await addProduct({
              productName: String(row.product_name || ''),
              category: String(row.category || ''),
              price: Number(row.price) || 0,
              cost: Number(row.cost) || 0,
              unitsSold: Number(row.units_sold) || 0,
              marketingSpend: Number(row.marketing_spend) || 0,
              rating: row.rating ? Number(row.rating) : null,
              region: String(row.region || ''),
            });
          }
        }}
      />

      {products.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card className="text-center py-12">
            <CardContent>
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="text-lg font-medium">No products yet</h3>
              <p className="text-muted-foreground text-sm">Click "Add Product" to start managing your products</p>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <Card>
          <CardHeader><CardTitle className="text-lg">Your Products ({products.length})</CardTitle></CardHeader>
          <CardContent>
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
                    <TableCell className={p.profit >= 0 ? 'text-accent' : 'text-destructive'}>
                      ₹{p.profit.toLocaleString()}
                    </TableCell>
                    <TableCell>{p.rating ? `${p.rating}⭐` : '—'}</TableCell>
                    <TableCell>{p.region}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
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
          </CardContent>
        </Card>
      )}

      {/* Edit Product Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit Product</DialogTitle></DialogHeader>
          <form onSubmit={handleEdit} className="space-y-3">
            {productFormFields(editForm, setEditForm as any)}
            <Button type="submit" className="w-full gradient-primary text-primary-foreground" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
