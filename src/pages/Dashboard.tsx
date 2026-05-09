import { useAuth } from '@/contexts/AuthContext';
import { useUserProducts, useUserRevenue } from '@/data/userProducts';
import { StatCard } from "@/components/StatCard";
import { DollarSign, TrendingUp, Award, AlertTriangle, Package } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { motion } from "framer-motion";
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const COLORS = ['hsl(217, 91%, 53%)', 'hsl(142, 71%, 45%)', 'hsl(25, 95%, 53%)', 'hsl(262, 83%, 58%)', 'hsl(340, 82%, 52%)'];

export default function Dashboard() {
  const { user } = useAuth();
  const { products } = useUserProducts(user?.id);
  const { revenue } = useUserRevenue(user?.id);

  const formatCurrency = (v: number) => `₹${(v / 100000).toFixed(1)}L`;

  if (products.length === 0 && revenue.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold font-display">{user?.companyName || 'Your Company'}</h1>
          <p className="text-muted-foreground text-sm">{user?.industry || ''} — Performance Overview</p>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card rounded-xl p-12 shadow-card border text-center">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold font-display mb-2">No Data Yet</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Start by adding your company details and products. Then add past monthly revenue to see charts and forecasts.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/company">
              <Button className="gradient-primary text-primary-foreground">Setup Company</Button>
            </Link>
            <Link to="/products">
              <Button variant="outline">Add Products</Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const totalRevenue = products.reduce((s, p) => s + p.revenue, 0);
  const totalProfit = products.reduce((s, p) => s + p.profit, 0);
  const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0';
  const bestProduct = products.length > 0 ? products.reduce((a, b) => a.profit > b.profit ? a : b) : null;
  const worstProduct = products.length > 0 ? products.reduce((a, b) => a.profit < b.profit ? a : b) : null;

  const productPerfData = products.map(p => ({
    name: p.productName,
    revenue: p.revenue,
    profit: p.profit,
    cost: p.cost * p.unitsSold,
  }));

  const pieData = products.map(p => ({ name: p.productName, value: p.revenue }));

  const regionMap: Record<string, { revenue: number; count: number }> = {};
  products.forEach(p => {
    if (!regionMap[p.region]) regionMap[p.region] = { revenue: 0, count: 0 };
    regionMap[p.region].revenue += p.revenue;
    regionMap[p.region].count += 1;
  });
  const regions = Object.entries(regionMap).map(([name, data]) => ({ name, revenue: data.revenue }));
  const maxRegionRev = Math.max(...regions.map(r => r.revenue), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">{user?.companyName || 'Your Company'}</h1>
        <p className="text-muted-foreground text-sm">{user?.industry || ''} — Performance Overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={DollarSign} delay={0} />
        <StatCard title="Total Profit" value={formatCurrency(totalProfit)} icon={TrendingUp} delay={0.1} />
        <StatCard title="Profit Margin" value={`${profitMargin}%`} icon={TrendingUp} delay={0.2} />
        <StatCard title="Best Product" value={bestProduct?.productName || '—'} icon={Award} subtitle={bestProduct ? formatCurrency(bestProduct.profit) : ''} delay={0.3} />
        <StatCard title="Worst Product" value={worstProduct?.productName || '—'} icon={AlertTriangle} subtitle={worstProduct ? formatCurrency(worstProduct.profit) : ''} delay={0.4} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {revenue.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-card rounded-xl p-5 shadow-card border">
            <h3 className="font-bold font-display mb-4">Revenue Over Time</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={revenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} fontSize={12} />
                <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
                <Line type="monotone" dataKey="revenue" stroke="hsl(217, 91%, 53%)" strokeWidth={3} dot={{ fill: 'hsl(217, 91%, 53%)' }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {products.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-card rounded-xl p-5 shadow-card border">
            <h3 className="font-bold font-display mb-4">Profit vs Cost by Product</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={productPerfData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} fontSize={12} />
                <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
                <Legend />
                <Bar dataKey="profit" fill="hsl(142, 71%, 45%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cost" fill="hsl(25, 95%, 53%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {products.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-card rounded-xl p-5 shadow-card border">
            <h3 className="font-bold font-display mb-4">Revenue by Product</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`} labelLine={false} fontSize={11}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {regions.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="bg-card rounded-xl p-5 shadow-card border">
            <h3 className="font-bold font-display mb-4">Region Performance</h3>
            <div className="space-y-4 mt-2">
              {regions.map(region => (
                <div key={region.name} className="flex items-center gap-4">
                  <span className="text-sm font-medium w-20">{region.name}</span>
                  <div className="flex-1 bg-muted rounded-full h-8 relative overflow-hidden">
                    <div className="h-full rounded-full gradient-primary flex items-center justify-end pr-3" style={{ width: `${(region.revenue / maxRegionRev) * 100}%` }}>
                      <span className="text-xs font-medium text-primary-foreground">₹{(region.revenue / 100000).toFixed(0)}L</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
