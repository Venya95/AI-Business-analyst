import { useState } from "react";
import { useAuth } from '@/contexts/AuthContext';
import { useUserProducts } from '@/data/userProducts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { motion } from "framer-motion";
import { SlidersHorizontal, ArrowRight, Package } from "lucide-react";
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function Simulation() {
  const { user } = useAuth();
  const { products } = useUserProducts(user?.id);
  const [selectedId, setSelectedId] = useState(products[0]?.id || '');
  const [marketing, setMarketing] = useState(0);
  const [costReduction, setCostReduction] = useState(0);
  const [priceChange, setPriceChange] = useState(0);

  if (!products.length) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-display">What-If Simulation</h1>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card rounded-xl p-12 shadow-card border text-center">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold font-display mb-2">No Products</h3>
          <p className="text-muted-foreground mb-4">Add products to run simulations.</p>
          <Link to="/products"><Button className="gradient-primary text-primary-foreground">Add Products</Button></Link>
        </motion.div>
      </div>
    );
  }

  const product = products.find(p => p.id === selectedId) || products[0];

  const newPrice = Math.round(product.price * (1 + priceChange / 100));
  const newCost = Math.round(product.cost * (1 - costReduction / 100));
  const demandEffect = 1 + (marketing * 0.5) / 100 - (priceChange * 0.3) / 100;
  const newUnits = Math.round(product.unitsSold * demandEffect);
  const currentProfit = product.profit;
  const newProfit = (newPrice - newCost) * newUnits;
  const profitChange = currentProfit !== 0 ? ((newProfit - currentProfit) / Math.abs(currentProfit) * 100).toFixed(1) : '0';

  const chartData = [
    { label: 'Current Profit', value: currentProfit, type: 'current' },
    { label: 'Simulated Profit', value: newProfit, type: 'simulated' },
  ];
  const formatCurrency = (v: number) => `₹${(v / 1000).toFixed(0)}K`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div><h1 className="text-2xl font-bold font-display">What-If Simulation</h1><p className="text-muted-foreground text-sm">{user?.companyName || 'Your Company'}</p></div>
        <Select value={selectedId} onValueChange={v => { setSelectedId(v); setMarketing(0); setCostReduction(0); setPriceChange(0); }}>
          <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
          <SelectContent>{products.map(p => <SelectItem key={p.id} value={p.id}>{p.productName}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl p-6 shadow-card border space-y-6">
          <div className="flex items-center gap-2 mb-2"><SlidersHorizontal className="h-5 w-5 text-primary" /><h3 className="font-bold font-display">Adjust Parameters</h3></div>
          <div><div className="flex justify-between text-sm mb-2"><span>Marketing Increase</span><span className="font-bold text-primary">{marketing}%</span></div><Slider value={[marketing]} onValueChange={v => setMarketing(v[0])} max={50} step={5} /></div>
          <div><div className="flex justify-between text-sm mb-2"><span>Cost Reduction</span><span className="font-bold text-accent">{costReduction}%</span></div><Slider value={[costReduction]} onValueChange={v => setCostReduction(v[0])} max={30} step={5} /></div>
          <div><div className="flex justify-between text-sm mb-2"><span>Price Change</span><span className="font-bold">{priceChange > 0 ? '+' : ''}{priceChange}%</span></div><Slider value={[priceChange]} onValueChange={v => setPriceChange(v[0])} min={-20} max={20} step={5} /></div>
          <div className="bg-muted rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">New Price</span><span className="font-medium">₹{newPrice.toLocaleString()}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">New Cost</span><span className="font-medium">₹{newCost.toLocaleString()}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Predicted Units</span><span className="font-medium">{newUnits.toLocaleString()}</span></div>
            <hr className="border-border" />
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Current Profit</span><span className="font-medium">{formatCurrency(currentProfit)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Simulated Profit</span><span className="font-bold text-primary">{formatCurrency(newProfit)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Change</span><span className={`font-bold ${Number(profitChange) >= 0 ? 'text-accent' : 'text-destructive'}`}>{Number(profitChange) > 0 ? '+' : ''}{profitChange}%</span></div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card rounded-xl p-6 shadow-card border">
          <h3 className="font-bold font-display mb-6">Profit Comparison</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData} barCategoryGap="30%"><CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" /><XAxis dataKey="label" fontSize={12} /><YAxis tickFormatter={v => formatCurrency(v)} fontSize={12} /><Tooltip formatter={(v: number) => formatCurrency(v)} /><Bar dataKey="value" radius={[8, 8, 0, 0]}>{chartData.map((entry, i) => <Cell key={i} fill={entry.type === 'current' ? 'hsl(217, 91%, 53%)' : 'hsl(142, 71%, 45%)'} />)}</Bar></BarChart>
          </ResponsiveContainer>
          {Number(profitChange) > 0 && (
            <div className="mt-4 bg-accent/5 rounded-lg p-4 flex items-center gap-3">
              <ArrowRight className="h-5 w-5 text-accent" />
              <p className="text-sm text-muted-foreground">Profit could increase by <span className="font-bold text-accent">{profitChange}%</span> to {formatCurrency(newProfit)}.</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
