import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, Send, Mic, MicOff, Bot, User, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useUserProducts, useUserRevenue, UserProduct } from '@/data/userProducts';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

function generateResponse(query: string, products: UserProduct[], revenue: { month: string; revenue: number }[], companyName: string): string {
  const q = query.toLowerCase();

  if (products.length === 0) {
    return `You haven't added any products yet. Go to **Products** page to add your products and then I can help you analyze them!\n\nTry asking:\n• "How is my revenue?"\n• "Which product is best?"\n• "How can I improve profit?"`;
  }

  const totalRevenue = products.reduce((s, p) => s + p.revenue, 0);
  const totalProfit = products.reduce((s, p) => s + p.profit, 0);
  const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0';
  const bestProduct = products.reduce((a, b) => a.profit > b.profit ? a : b);
  const worstProduct = products.reduce((a, b) => a.profit < b.profit ? a : b);

  // Revenue / sales / performance
  if (q.includes('revenue') || q.includes('sales') || q.includes('performance') || q.includes('overview')) {
    return `**${companyName} Revenue Analysis**\n\nTotal Revenue: ₹${totalRevenue.toLocaleString()}\nTotal Profit: ₹${totalProfit.toLocaleString()}\nProfit Margin: ${profitMargin}%\nProducts: ${products.length}\n\nBest Product: ${bestProduct.productName}\nWorst Product: ${worstProduct.productName}`;
  }

  // Loss / failing / problems
  if (q.includes('losing') || q.includes('failing') || q.includes('drop') || q.includes('decline') || q.includes('loss') || q.includes('problem') || q.includes('why')) {
    const issues: string[] = [];
    products.forEach(p => {
      const margin = p.revenue > 0 ? ((p.profit / p.revenue) * 100) : 0;
      if (p.profit < 0) issues.push(`**${p.productName}:** Operating at a loss of ₹${Math.abs(p.profit).toLocaleString()}`);
      else if (margin < 20) issues.push(`**${p.productName}:** Low margin at ${margin.toFixed(1)}%`);
    });
    if (issues.length === 0) return `Good news! No significant issues detected for ${companyName}. All products are performing within normal ranges.`;
    return `**Issues Detected for ${companyName}:**\n\n${issues.join('\n\n')}\n\n💡 Consider adjusting pricing or reducing costs for these products.`;
  }

  // Best / top performing
  if (q.includes('best') || q.includes('top') || q.includes('perform')) {
    const sorted = [...products].sort((a, b) => b.profit - a.profit);
    return `**Top Performing Products (${companyName}):**\n\n${sorted.map((p, i) => `${i + 1}. **${p.productName}** — Profit: ₹${p.profit.toLocaleString()}, Units: ${p.unitsSold}`).join('\n')}`;
  }

  // Forecast / predict
  if (q.includes('predict') || q.includes('forecast') || q.includes('future') || q.includes('next month')) {
    if (revenue.length < 3) return 'You need at least 3 months of revenue data to generate forecasts. Add more data in **Company Profile**.';
    const n = revenue.length;
    const sumX = revenue.reduce((s, _, i) => s + i, 0);
    const sumY = revenue.reduce((s, r) => s + r.revenue, 0);
    const sumXY = revenue.reduce((s, r, i) => s + i * r.revenue, 0);
    const sumX2 = revenue.reduce((s, _, i) => s + i * i, 0);
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    const nextMonth = Math.round(intercept + slope * n);
    return `**Revenue Forecast for ${companyName}:**\n\nPredicted next month: ₹${nextMonth.toLocaleString()}\nTrend: ${slope > 0 ? '📈 Growing' : '📉 Declining'}\n\n🎯 Visit the **Forecast** page for detailed predictions with charts.`;
  }

  // Profit / improve
  if (q.includes('profit') || q.includes('increase') || q.includes('improve') || q.includes('grow')) {
    return `**Profit Improvement Tips for ${companyName}:**\n\nCurrent Margin: ${profitMargin}%\n\n1. **Optimize ${worstProduct.productName}** — Your weakest product (₹${worstProduct.profit.toLocaleString()} profit)\n2. **Reduce costs** — Negotiate supplier contracts to cut costs by 10-15%\n3. **Increase marketing** — Digital marketing can boost sales 15-25%\n4. **Focus on ${bestProduct.productName}** — Your best performer, consider scaling up`;
  }

  // Specific product query
  for (const product of products) {
    if (q.includes(product.productName.toLowerCase())) {
      const margin = product.revenue > 0 ? ((product.profit / product.revenue) * 100).toFixed(1) : '0';
      return `**${product.productName} Analysis:**\n\nRevenue: ₹${product.revenue.toLocaleString()}\nProfit: ₹${product.profit.toLocaleString()}\nMargin: ${margin}%\nUnits Sold: ${product.unitsSold}\nRating: ${product.rating || 'N/A'}\n\n${product.profit < 0 ? '⚠️ This product is operating at a loss.' : '✅ This product is profitable.'}`;
    }
  }

  // Help fallback
  return `I can help you analyze **${companyName}**! Try asking:\n\n• "How is my revenue performing?"\n• "Why is my product losing sales?"\n• "Which product performs best?"\n• "Predict next month revenue"\n• "How can I increase profit?"\n• "${products[0]?.productName}" (any product name)`;
}

export default function AIChatbot() {
  const { user } = useAuth();
  const { products } = useUserProducts(user?.id);
  const { revenue } = useUserRevenue(user?.id);
  const companyName = user?.companyName || 'Your Company';

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: `Hello! I'm your AI Business Assistant. I can analyze your company's performance, detect issues, forecast revenue, and suggest improvements.\n\nTry asking me anything about your business!` },
  ]);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    setTimeout(() => {
      const response = generateResponse(text, products, revenue, companyName);
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content: response }]);
    }, 500);
  };

  const toggleVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: 'Voice recognition is not supported in this browser. Please try Chrome.' }]);
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      sendMessage(transcript);
      setListening(false);
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognition.start();
    setListening(true);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-20 right-6 z-50 w-[400px] max-h-[520px]"
          >
            <Card className="shadow-elevated border-border/50 flex flex-col max-h-[520px]">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <CardTitle className="text-base">AI Assistant</CardTitle>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setOpen(false)}><X className="h-4 w-4" /></Button>
              </CardHeader>
              <CardContent className="flex flex-col flex-1 min-h-0 pb-3">
                <ScrollArea className="flex-1 pr-2 mb-3" style={{ maxHeight: 360 }}>
                  <div className="space-y-3">
                    {messages.map(msg => (
                      <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'assistant' && (
                          <div className="h-6 w-6 rounded-full gradient-primary flex items-center justify-center shrink-0 mt-1">
                            <Bot className="h-3 w-3 text-primary-foreground" />
                          </div>
                        )}
                        <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
                          msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
                        }`}>
                          {msg.content}
                        </div>
                        {msg.role === 'user' && (
                          <div className="h-6 w-6 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-1">
                            <User className="h-3 w-3 text-secondary-foreground" />
                          </div>
                        )}
                      </div>
                    ))}
                    <div ref={scrollRef} />
                  </div>
                </ScrollArea>
                <div className="flex gap-2">
                  <Button
                    variant={listening ? 'destructive' : 'outline'}
                    size="icon"
                    onClick={toggleVoice}
                    className="shrink-0"
                  >
                    {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </Button>
                  <Input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
                    placeholder="Ask about your business..."
                    className="flex-1"
                  />
                  <Button size="icon" onClick={() => sendMessage(input)} className="gradient-primary text-primary-foreground shrink-0">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full gradient-primary shadow-elevated flex items-center justify-center"
      >
        <MessageSquare className="h-6 w-6 text-primary-foreground" />
      </motion.button>
    </>
  );
}
