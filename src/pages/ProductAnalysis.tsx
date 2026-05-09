import { useState } from "react";
import { useAuth } from '@/contexts/AuthContext';
import { useUserProducts } from '@/data/userProducts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Package } from "lucide-react";
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function ProductAnalysis() {
  const { user } = useAuth();
  const { products } = useUserProducts(user?.id);
  const [selectedId, setSelectedId] = useState(products[0]?.id || '');
  const product = products.find(p => p.id === selectedId) || products[0];

  if (!products.length) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-display">Product Analysis</h1>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card rounded-xl p-12 shadow-card border text-center">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold font-display mb-2">No Products Yet</h3>
          <p className="text-muted-foreground mb-4">Add products first to see analysis.</p>
          <Link to="/products"><Button className="gradient-primary text-primary-foreground">Add Products</Button></Link>
        </motion.div>
      </div>
    );
  }

  const margin = product.revenue > 0 ? ((product.profit / product.revenue) * 100).toFixed(1) : '0';
  const formatCurrency = (v: number) => `₹${(v / 100000).toFixed(1)}L`;

  const issues: string[] = [];
  const suggestions: string[] = [];
  if (product.profit < 0) issues.push('Product is operating at a loss');
  if (Number(margin) < 20) issues.push(`Low profit margin at ${margin}%`);
  if (product.rating && product.rating < 3) issues.push(`Low customer rating: ${product.rating}/5`);
  if (product.marketingSpend > product.profit) issues.push('Marketing spend exceeds profit');
  if (issues.length === 0) issues.push('No critical issues detected');

  if (product.profit < 0) suggestions.push('Consider increasing price or reducing cost');
  if (Number(margin) < 30) suggestions.push('Negotiate with suppliers to reduce cost');
  if (product.rating && product.rating < 4) suggestions.push('Focus on quality improvements to boost rating');
  suggestions.push('Explore new regions for expansion');
  if (product.marketingSpend < product.revenue * 0.1) suggestions.push('Consider increasing marketing budget');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display">Product Analysis</h1>
          <p className="text-muted-foreground text-sm">{user?.companyName || 'Your Company'}</p>
        </div>
        <Select value={selectedId} onValueChange={setSelectedId}>
          <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
          <SelectContent>{products.map(p => <SelectItem key={p.id} value={p.id}>{p.productName}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Revenue', value: formatCurrency(product.revenue) },
          { label: 'Profit', value: formatCurrency(product.profit) },
          { label: 'Margin', value: `${margin}%` },
          { label: 'Units Sold', value: product.unitsSold.toLocaleString() },
        ].map((kpi, i) => (
          <motion.div key={kpi.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-card rounded-xl p-4 shadow-card border">
            <p className="text-xs text-muted-foreground">{kpi.label}</p>
            <p className="text-xl font-bold font-display">{kpi.value}</p>
          </motion.div>
        ))}
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-card rounded-xl p-6 shadow-card border">
        <div className="flex items-center gap-2 mb-4"><Package className="h-5 w-5 text-primary" /><h3 className="font-bold font-display text-lg">AI Analysis — {product.productName}</h3></div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-destructive/5 rounded-lg p-4">
            <h4 className="font-semibold text-sm flex items-center gap-2 mb-3"><AlertTriangle className="h-4 w-4 text-destructive" /> Problems Detected</h4>
            <ul className="space-y-2">{issues.map((issue, i) => <li key={i} className="text-sm text-muted-foreground flex items-start gap-2"><span className="text-destructive mt-1">•</span> {issue}</li>)}</ul>
          </div>
          <div className="bg-accent/5 rounded-lg p-4">
            <h4 className="font-semibold text-sm flex items-center gap-2 mb-3"><CheckCircle2 className="h-4 w-4 text-accent" /> AI Suggestions</h4>
            <ul className="space-y-2">{suggestions.map((s, i) => <li key={i} className="text-sm text-muted-foreground flex items-start gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-accent mt-0.5 flex-shrink-0" /> {s}</li>)}</ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
