import { useAuth } from '@/contexts/AuthContext';
import { useUserProducts } from '@/data/userProducts';
import { motion } from "framer-motion";
import { Brain, AlertTriangle, CheckCircle2, Lightbulb, Package } from "lucide-react";
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function AIInsights() {
  const { user } = useAuth();
  const { products } = useUserProducts(user?.id);

  if (!products.length) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-display">AI Insights</h1>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card rounded-xl p-12 shadow-card border text-center">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold font-display mb-2">No Data</h3>
          <p className="text-muted-foreground mb-4">Add products to get AI insights.</p>
          <Link to="/products"><Button className="gradient-primary text-primary-foreground">Add Products</Button></Link>
        </motion.div>
      </div>
    );
  }

  const totalRevenue = products.reduce((s, p) => s + p.revenue, 0);
  const totalProfit = products.reduce((s, p) => s + p.profit, 0);
  const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0';
  const bestProduct = products.reduce((a, b) => a.profit > b.profit ? a : b);
  const worstProduct = products.reduce((a, b) => a.profit < b.profit ? a : b);

  const recommendations: { type: 'warning' | 'success' | 'info'; title: string; detail: string }[] = [];

  products.forEach(p => {
    const margin = p.revenue > 0 ? ((p.profit / p.revenue) * 100) : 0;
    if (p.profit < 0) recommendations.push({ type: 'warning', title: `${p.productName} — Operating at Loss`, detail: `This product is losing ₹${Math.abs(p.profit).toLocaleString()}. Consider price increase or cost reduction.` });
    else if (margin < 20) recommendations.push({ type: 'info', title: `${p.productName} — Low Margin (${margin.toFixed(1)}%)`, detail: 'Consider negotiating with suppliers or increasing price.' });
    if (p.rating && p.rating < 3) recommendations.push({ type: 'warning', title: `${p.productName} — Low Rating`, detail: `Rating is ${p.rating}/5. Focus on quality improvements.` });
  });

  if (totalProfit > 0) recommendations.push({ type: 'success', title: `Best Performer: ${bestProduct.productName}`, detail: `Generating ₹${bestProduct.profit.toLocaleString()} profit. Consider increasing marketing for this product.` });
  if (products.length > 1 && worstProduct.profit < bestProduct.profit) recommendations.push({ type: 'info', title: `Underperformer: ${worstProduct.productName}`, detail: `Only ₹${worstProduct.profit.toLocaleString()} profit. Evaluate if this product line should continue.` });

  if (recommendations.length === 0) recommendations.push({ type: 'success', title: 'All Products Performing Well', detail: 'No critical issues detected. Keep monitoring trends.' });

  const iconMap = { warning: AlertTriangle, success: CheckCircle2, info: Lightbulb };
  const colorMap = { warning: 'text-destructive', success: 'text-accent', info: 'text-primary' };
  const bgMap = { warning: 'bg-destructive/5 border-destructive/10', success: 'bg-accent/5 border-accent/10', info: 'bg-primary/5 border-primary/10' };

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold font-display">AI Insights & Recommendations</h1><p className="text-muted-foreground text-sm">{user?.companyName || 'Your Company'}</p></div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl p-6 shadow-card border">
        <div className="flex items-center gap-2 mb-4"><Brain className="h-5 w-5 text-primary" /><h3 className="font-bold font-display">AI Summary</h3></div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {user?.companyName || 'Your company'} has {products.length} products generating ₹{totalRevenue.toLocaleString()} total revenue with a {profitMargin}% profit margin. {totalProfit > 0 ? `Total profit is ₹${totalProfit.toLocaleString()}.` : 'The company is currently operating at a net loss.'}
        </p>
      </motion.div>
      <div className="space-y-4">
        {recommendations.map((rec, i) => { const Icon = iconMap[rec.type]; return (
          <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className={`rounded-xl p-5 border ${bgMap[rec.type]}`}>
            <div className="flex items-start gap-3"><Icon className={`h-5 w-5 mt-0.5 flex-shrink-0 ${colorMap[rec.type]}`} /><div><h4 className="font-semibold font-display text-sm">{rec.title}</h4><p className="text-sm text-muted-foreground mt-1">{rec.detail}</p></div></div>
          </motion.div>
        ); })}
      </div>
    </div>
  );
}
