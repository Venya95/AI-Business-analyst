import { useState } from "react";
import { useAuth } from '@/contexts/AuthContext';
import { useUserProducts } from '@/data/userProducts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";
import { Package } from "lucide-react";
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const SENTIMENT_COLORS = ['hsl(142, 71%, 45%)', 'hsl(0, 84%, 60%)', 'hsl(214, 20%, 70%)'];

export default function ReviewAnalysis() {
  const { user } = useAuth();
  const { products } = useUserProducts(user?.id);
  const [selectedId, setSelectedId] = useState('');

  const effectiveId = selectedId || products[0]?.id || '';
  const product = products.find(p => p.id === effectiveId) || products[0];

  if (!products.length) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-display">Review Analysis</h1>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card rounded-xl p-12 shadow-card border text-center">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold font-display mb-2">No Products</h3>
          <p className="text-muted-foreground mb-4">Add products to see review analysis.</p>
          <Link to="/products"><Button className="gradient-primary text-primary-foreground">Add Products</Button></Link>
        </motion.div>
      </div>
    );
  }

  const rating = product.rating || 3;
  const total = Math.round(product.unitsSold * 0.1);
  const positive = Math.round(total * (rating / 5) * 0.8);
  const negative = Math.round(total * ((5 - rating) / 5) * 0.6);
  const neutral = Math.max(0, total - positive - negative);
  const sentimentScore = total > 0 ? Math.round((positive / total) * 100) : 50;

  const sentimentData = [
    { name: 'Positive', value: positive },
    { name: 'Negative', value: negative },
    { name: 'Neutral', value: neutral },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div><h1 className="text-2xl font-bold font-display">Review Analysis</h1><p className="text-muted-foreground text-sm">{user?.companyName || 'Your Company'}</p></div>
        <Select value={effectiveId} onValueChange={setSelectedId}>
          <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
          <SelectContent>{products.map(p => <SelectItem key={p.id} value={p.id}>{p.productName}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Reviews', value: total },
          { label: 'Positive', value: positive },
          { label: 'Negative', value: negative },
          { label: 'Sentiment Score', value: `${sentimentScore}%` },
        ].map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-card rounded-xl p-4 shadow-card border">
            <p className="text-xs text-muted-foreground">{card.label}</p>
            <p className="text-xl font-bold font-display mt-1">{card.value}</p>
          </motion.div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card rounded-xl p-5 shadow-card border">
          <h3 className="font-bold font-display mb-4">Sentiment Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart><Pie data={sentimentData} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" label={({ name, value }) => `${name}: ${value}`} fontSize={12}>{sentimentData.map((_, i) => <Cell key={i} fill={SENTIMENT_COLORS[i]} />)}</Pie><Tooltip /></PieChart>
          </ResponsiveContainer>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-card rounded-xl p-5 shadow-card border">
          <h3 className="font-bold font-display mb-4">Product Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Product</span><span className="font-medium">{product.productName}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Category</span><span className="font-medium">{product.category}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Rating</span><span className="font-medium">{product.rating ? `${product.rating}⭐` : 'N/A'}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Units Sold</span><span className="font-medium">{product.unitsSold.toLocaleString()}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Revenue</span><span className="font-medium">₹{product.revenue.toLocaleString()}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Profit</span><span className={`font-medium ${product.profit >= 0 ? 'text-accent' : 'text-destructive'}`}>₹{product.profit.toLocaleString()}</span></div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
