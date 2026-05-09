import { useAuth } from '@/contexts/AuthContext';
import { useUserRevenue } from '@/data/userProducts';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, BarChart, Bar, Legend } from "recharts";
import { motion } from "framer-motion";
import { TrendingUp, Package, Download, FileSpreadsheet } from "lucide-react";
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { exportToExcel } from '@/lib/exportExcel';
import ExcelUpload from '@/components/ExcelUpload';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { useState } from 'react';

interface GrowthData {
  month: string;
  revenue: number;
  profit: number;
  cost: number;
}

export default function Forecast() {
  const { user } = useAuth();
  const { revenue, addMonth } = useUserRevenue(user?.id);
  const [growthData, setGrowthData] = useState<GrowthData[]>([]);

  const downloadSampleTemplate = () => {
    const sampleData = [
      { month: 'Jan', revenue: 500000, cost: 350000, profit: 150000 },
      { month: 'Feb', revenue: 550000, cost: 370000, profit: 180000 },
      { month: 'Mar', revenue: 600000, cost: 380000, profit: 220000 },
      { month: 'Apr', revenue: 620000, cost: 400000, profit: 220000 },
      { month: 'May', revenue: 700000, cost: 420000, profit: 280000 },
    ];
    exportToExcel(sampleData, 'forecast_sample_template');
    toast.success('Sample template downloaded!');
  };

  const handleGrowthImport = async (data: Record<string, unknown>[]) => {
    const parsed: GrowthData[] = data.map(row => ({
      month: String(row.month || ''),
      revenue: Number(row.revenue) || 0,
      profit: Number(row.profit) || 0,
      cost: Number(row.cost) || 0,
    }));
    setGrowthData(parsed);

    // Also save revenue data to DB
    for (const row of parsed) {
      if (row.month && row.revenue) {
        await addMonth(row.month, row.revenue);
      }
    }
    toast.success('Growth data imported and revenue synced!');
  };

  const allRevenue = growthData.length > 0 ? growthData.map(g => ({ month: g.month, revenue: g.revenue })) : revenue;

  if (allRevenue.length < 3 && growthData.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold font-display">Revenue Forecast</h1>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card rounded-xl p-12 shadow-card border text-center">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold font-display mb-2">Need More Data</h3>
          <p className="text-muted-foreground mb-4">Add at least 3 months of revenue data or upload an Excel sheet to generate forecasts.</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link to="/company"><Button className="gradient-primary text-primary-foreground">Add Revenue Data</Button></Link>
            <Button variant="outline" onClick={downloadSampleTemplate}>
              <Download className="mr-2 h-4 w-4" /> Download Sample Template
            </Button>
          </div>
        </motion.div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              <div>
                <CardTitle>Upload Growth Data (Excel)</CardTitle>
                <CardDescription>
                  Required columns: <strong>month</strong>, <strong>revenue</strong>, <strong>cost</strong>, <strong>profit</strong>
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <ExcelUpload type="revenue" onImport={handleGrowthImport} />
            <Button variant="outline" size="sm" onClick={downloadSampleTemplate}>
              <Download className="mr-2 h-4 w-4" /> Download Sample Template
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const n = allRevenue.length;
  const sumX = allRevenue.reduce((s, _, i) => s + i, 0);
  const sumY = allRevenue.reduce((s, r) => s + r.revenue, 0);
  const sumXY = allRevenue.reduce((s, r, i) => s + i * r.revenue, 0);
  const sumX2 = allRevenue.reduce((s, _, i) => s + i * i, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  const FUTURE_MONTHS = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
  const predictions = FUTURE_MONTHS.slice(0, 3).map((m, i) => ({
    month: m, revenue: Math.round(intercept + slope * (n + i)), predicted: true,
  }));

  const lastActual = allRevenue[allRevenue.length - 1];
  const enriched = [
    ...allRevenue.map(r => ({ month: r.month, actual: r.revenue, predicted: null as number | null, upper: null as number | null, lower: null as number | null })),
    { month: lastActual.month, actual: null, predicted: lastActual.revenue, upper: null, lower: null },
    ...predictions.map(p => ({ month: p.month, actual: null, predicted: p.revenue, upper: Math.round(p.revenue * 1.1), lower: Math.round(p.revenue * 0.9) })),
  ];

  const confidence = Math.max(60, Math.min(95, 85 - Math.round(Math.abs(slope) / (sumY / n) * 10)));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold font-display">Revenue Forecast</h1>
          <p className="text-muted-foreground text-sm">{user?.companyName || 'Your Company'} — Predictions</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={downloadSampleTemplate}>
            <Download className="mr-2 h-4 w-4" /> Sample Template
          </Button>
          <Button variant="outline" size="sm" onClick={() => {
            const exportData = enriched.map(d => ({
              month: d.month,
              actual_revenue: d.actual ?? '',
              predicted_revenue: d.predicted ?? '',
              upper_bound: d.upper ?? '',
              lower_bound: d.lower ?? '',
            }));
            exportToExcel(exportData, `${user?.companyName || 'forecast'}_data`);
            toast.success('Forecast Excel downloaded!');
          }}>
            <Download className="mr-2 h-4 w-4" /> Download Forecast
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl p-5 shadow-card border">
          <p className="text-xs text-muted-foreground">Forecast Model</p>
          <p className="text-lg font-bold font-display">Linear Regression</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card rounded-xl p-5 shadow-card border">
          <p className="text-xs text-muted-foreground">Confidence Score</p>
          <p className="text-lg font-bold font-display text-primary">{confidence}%</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card rounded-xl p-5 shadow-card border">
          <p className="text-xs text-muted-foreground">Predicted Next Month</p>
          <p className="text-lg font-bold font-display text-accent">₹{predictions[0]?.revenue.toLocaleString()}</p>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-card rounded-xl p-6 shadow-card border">
        <div className="flex items-center gap-2 mb-6"><TrendingUp className="h-5 w-5 text-primary" /><h3 className="font-bold font-display text-lg">Past vs Predicted Revenue</h3></div>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={enriched}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" fontSize={12} />
            <YAxis tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} fontSize={12} />
            <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
            <Area type="monotone" dataKey="upper" stroke="none" fill="hsl(var(--primary))" fillOpacity={0.1} />
            <Area type="monotone" dataKey="lower" stroke="none" fill="hsl(var(--background))" fillOpacity={1} />
            <Area type="monotone" dataKey="actual" stroke="hsl(var(--primary))" strokeWidth={3} fill="hsl(var(--primary))" fillOpacity={0.05} dot={{ fill: 'hsl(var(--primary))', r: 5 }} connectNulls={false} />
            <Area type="monotone" dataKey="predicted" stroke="hsl(var(--accent))" strokeWidth={3} strokeDasharray="8 4" fill="hsl(var(--accent))" fillOpacity={0.05} dot={{ fill: 'hsl(var(--accent))', r: 5 }} connectNulls={false} />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {growthData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-card rounded-xl p-6 shadow-card border">
          <h3 className="font-bold font-display text-lg mb-4">Monthly Profit vs Cost Breakdown</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={growthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} fontSize={12} />
              <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
              <Legend />
              <Bar dataKey="revenue" fill="hsl(var(--primary))" name="Revenue" radius={[4,4,0,0]} />
              <Bar dataKey="cost" fill="hsl(var(--destructive))" name="Cost" radius={[4,4,0,0]} />
              <Bar dataKey="profit" fill="hsl(var(--accent))" name="Profit" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            <div>
              <CardTitle>Upload Growth Data (Excel)</CardTitle>
              <CardDescription>
                Required columns: <strong>month</strong>, <strong>revenue</strong>, <strong>cost</strong>, <strong>profit</strong>
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <ExcelUpload type="revenue" onImport={handleGrowthImport} />
          <Button variant="outline" size="sm" onClick={downloadSampleTemplate}>
            <Download className="mr-2 h-4 w-4" /> Download Sample Template
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
