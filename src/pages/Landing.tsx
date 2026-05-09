import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Brain, TrendingUp, BarChart3, Lightbulb, Zap, Target, ArrowRight, CheckCircle2 } from "lucide-react";

const features = [
  { icon: BarChart3, title: "Smart Analytics", desc: "Real-time dashboards with automated KPI tracking and trend detection" },
  { icon: Brain, title: "AI Diagnostics", desc: "Understand exactly why products succeed or fail with AI-powered analysis" },
  { icon: TrendingUp, title: "Revenue Forecasting", desc: "ML-powered predictions with confidence intervals for future planning" },
  { icon: Lightbulb, title: "Actionable Insights", desc: "Get specific, data-backed recommendations to improve performance" },
  { icon: Zap, title: "What-If Simulation", desc: "Test pricing, marketing, and cost scenarios before committing" },
  { icon: Target, title: "Review Intelligence", desc: "Analyze customer sentiment to identify improvement opportunities" },
];

const stats = [
  { value: "3x", label: "Faster Decisions" },
  { value: "40%", label: "Cost Reduction" },
  { value: "95%", label: "Forecast Accuracy" },
  { value: "500+", label: "Insights Generated" },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="gradient-hero text-secondary-foreground min-h-[90vh] flex items-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary rounded-full blur-[100px]" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-accent rounded-full blur-[120px]" />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <span className="inline-flex items-center gap-2 bg-primary/20 text-primary-foreground/80 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
                <Zap className="h-3.5 w-3.5" /> AI-Powered Business Intelligence
              </span>
              <h1 className="text-5xl md:text-7xl font-bold font-display leading-tight mb-6">
                Understand Why Your Product{" "}
                <span className="text-gradient">Succeeds or Fails</span>
              </h1>
              <p className="text-lg md:text-xl text-secondary-foreground/60 mb-8 max-w-xl">
                AI-driven analysis of product performance, revenue forecasting, and
                actionable recommendations — all in one intelligent dashboard.
              </p>
              <div className="flex gap-4 flex-wrap">
                <Button
                  size="lg"
                  className="gradient-primary text-primary-foreground px-8 py-6 text-base font-semibold rounded-xl"
                  onClick={() => navigate("/dashboard")}
                >
                  Try Demo <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-secondary-foreground/20 text-secondary-foreground bg-transparent hover:bg-secondary-foreground/10 px-8 py-6 text-base rounded-xl"
                  onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Learn More
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-card border-b">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <h3 className="text-4xl font-bold font-display text-primary">{stat.value}</h3>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="py-20">
        <div className="container mx-auto px-6 text-center max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              The Problem with Traditional Analysis
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Most businesses rely on spreadsheets and gut feelings. By the time you spot a trend, it's already too late.
            </p>
            <div className="grid md:grid-cols-3 gap-6 text-left">
              {[
                "Manual data crunching wastes hours every week",
                "Delayed insights mean missed opportunities",
                "No predictive capability for future planning",
              ].map((problem, i) => (
                <div key={i} className="bg-destructive/5 border border-destructive/10 rounded-xl p-5">
                  <p className="text-sm font-medium text-foreground">{problem}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-muted/50">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-3">
              Powerful Features
            </h2>
            <p className="text-muted-foreground text-lg">Everything you need to make data-driven decisions</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-card rounded-xl p-6 shadow-card border hover:shadow-elevated transition-shadow"
              >
                <div className="h-10 w-10 rounded-lg gradient-primary flex items-center justify-center mb-4">
                  <f.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <h3 className="font-bold font-display text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Example Insight */}
      <section className="py-20">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold font-display text-center mb-8">Example AI Insight</h2>
            <div className="bg-card rounded-2xl p-8 shadow-elevated border">
              <div className="flex items-center gap-3 mb-4">
                <Brain className="h-6 w-6 text-primary" />
                <h3 className="font-bold font-display text-xl">Smart Watch — Example Company</h3>
              </div>
              <div className="space-y-3">
                <div className="bg-destructive/5 rounded-lg p-4">
                  <h4 className="font-semibold text-sm text-destructive mb-2">Problems Detected</h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Cost increased 18% in last 3 months</li>
                    <li>• Sales dropped 23% in North region</li>
                    <li>• 50% negative customer reviews about battery life</li>
                  </ul>
                </div>
                <div className="bg-accent/5 rounded-lg p-4">
                  <h4 className="font-semibold text-sm text-accent mb-2">AI Recommendations</h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" /> Reduce manufacturing cost by 10%</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" /> Increase digital marketing by 15%</li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" /> Improve battery life — top customer complaint</li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 gradient-hero">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold font-display text-secondary-foreground mb-4">
            Ready to Transform Your Business?
          </h2>
          <p className="text-secondary-foreground/60 mb-8 text-lg">
            Try the interactive demo with real sample data
          </p>
          <Button
            size="lg"
            className="gradient-primary text-primary-foreground px-10 py-6 text-lg font-semibold rounded-xl"
            onClick={() => navigate("/dashboard")}
          >
            Launch Demo Dashboard <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary py-8">
        <div className="container mx-auto px-6 text-center">
          <p className="text-secondary-foreground/40 text-sm">
            AI Business Performance Analyzer — College Engineering Project Demo
          </p>
        </div>
      </footer>
    </div>
  );
}
