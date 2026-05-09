export interface Product {
  name: string;
  price: number;
  cost: number;
  unitsSold: number;
  reviews?: { text: string; sentiment: 'positive' | 'negative' | 'neutral' }[];
}

export interface MonthlyData {
  month: string;
  revenue: number;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  products: Product[];
  monthlyRevenue: MonthlyData[];
  regions: { name: string; revenue: number; growth: number }[];
}

// Demo companies removed — all data now comes from the database
export const companies: Company[] = [];

// AI Analysis Engine
export function analyzeProduct(product: Product) {
  const revenue = product.price * product.unitsSold;
  const totalCost = product.cost * product.unitsSold;
  const profit = revenue - totalCost;
  const profitMargin = ((profit / revenue) * 100).toFixed(1);
  const costRatio = ((product.cost / product.price) * 100).toFixed(1);

  const issues: string[] = [];
  const suggestions: string[] = [];

  if (Number(costRatio) > 70) {
    issues.push(`High cost ratio at ${costRatio}% — margins are thin`);
    suggestions.push('Negotiate with suppliers to reduce cost by 10-15%');
  }
  if (product.unitsSold < 300) {
    issues.push(`Low sales volume (${product.unitsSold} units)`);
    suggestions.push('Increase digital marketing spend by 15%');
  }
  if (Number(profitMargin) < 20) {
    issues.push(`Profit margin below 20% (${profitMargin}%)`);
    suggestions.push('Consider price optimization or premium variant');
  }

  const negativeReviews = product.reviews?.filter(r => r.sentiment === 'negative') || [];
  const totalReviews = product.reviews?.length || 0;
  if (totalReviews > 0 && negativeReviews.length / totalReviews > 0.3) {
    issues.push(`${((negativeReviews.length / totalReviews) * 100).toFixed(0)}% negative reviews detected`);
    suggestions.push('Address top customer complaints to improve satisfaction');
  }

  if (issues.length === 0) {
    issues.push('No critical issues detected — product performing well');
  }
  if (suggestions.length === 0) {
    suggestions.push('Maintain current strategy and monitor KPIs');
  }

  return { revenue, totalCost, profit, profitMargin, costRatio, issues, suggestions };
}

export function analyzeCompany(company: Company) {
  const totalRevenue = company.products.reduce((sum, p) => sum + p.price * p.unitsSold, 0);
  const totalCost = company.products.reduce((sum, p) => sum + p.cost * p.unitsSold, 0);
  const totalProfit = totalRevenue - totalCost;
  const profitMargin = ((totalProfit / totalRevenue) * 100).toFixed(1);

  const bestProduct = [...company.products].sort((a, b) => (b.price - b.cost) * b.unitsSold - (a.price - a.cost) * a.unitsSold)[0];
  const worstProduct = [...company.products].sort((a, b) => (a.price - a.cost) * a.unitsSold - (b.price - b.cost) * b.unitsSold)[0];

  const revenueData = company.monthlyRevenue;
  const lastTwo = revenueData.slice(-2);
  const growthRate = lastTwo.length === 2 ? (((lastTwo[1].revenue - lastTwo[0].revenue) / lastTwo[0].revenue) * 100).toFixed(1) : '0';

  return { totalRevenue, totalCost, totalProfit, profitMargin, bestProduct, worstProduct, growthRate };
}

export function generateForecast(monthlyRevenue: MonthlyData[]) {
  const values = monthlyRevenue.map(d => d.revenue);
  const n = values.length;
  const xMean = (n - 1) / 2;
  const yMean = values.reduce((a, b) => a + b, 0) / n;

  let num = 0, den = 0;
  for (let i = 0; i < n; i++) {
    num += (i - xMean) * (values[i] - yMean);
    den += (i - xMean) * (i - xMean);
  }
  const slope = den !== 0 ? num / den : 0;
  const intercept = yMean - slope * xMean;

  const futureMonths = ['Jun', 'Jul', 'Aug', 'Sep'];
  const predictions = futureMonths.map((month, i) => ({
    month,
    revenue: Math.round(intercept + slope * (n + i)),
    predicted: true,
  }));

  const confidence = Math.abs(slope) / yMean;
  const pastData = monthlyRevenue.map(d => ({ ...d, predicted: false }));

  return { data: [...pastData, ...predictions], confidence: Math.min(confidence * 100, 95).toFixed(0) };
}

export function getReviewAnalysis(product: Product) {
  const reviews = product.reviews || [];
  const positive = reviews.filter(r => r.sentiment === 'positive');
  const negative = reviews.filter(r => r.sentiment === 'negative');
  const neutral = reviews.filter(r => r.sentiment === 'neutral');

  const issueKeywords: Record<string, number> = {};
  negative.forEach(r => {
    const words = r.text.toLowerCase();
    if (words.includes('battery')) issueKeywords['Battery Life'] = (issueKeywords['Battery Life'] || 0) + 1;
    if (words.includes('price') || words.includes('expensive') || words.includes('overpriced')) issueKeywords['Price Concerns'] = (issueKeywords['Price Concerns'] || 0) + 1;
    if (words.includes('quality') || words.includes('cheap') || words.includes('wear') || words.includes('scratch') || words.includes('fade') || words.includes('shrink')) issueKeywords['Quality Issues'] = (issueKeywords['Quality Issues'] || 0) + 1;
    if (words.includes('sugar') || words.includes('dry')) issueKeywords['Taste/Composition'] = (issueKeywords['Taste/Composition'] || 0) + 1;
  });

  const topIssues = Object.entries(issueKeywords)
    .sort((a, b) => b[1] - a[1])
    .map(([issue, count]) => ({
      issue,
      percentage: ((count / reviews.length) * 100).toFixed(0),
    }));

  return {
    total: reviews.length,
    positive: positive.length,
    negative: negative.length,
    neutral: neutral.length,
    sentimentScore: reviews.length > 0 ? ((positive.length / reviews.length) * 100).toFixed(0) : '0',
    topIssues,
    reviews,
  };
}

export function simulateWhatIf(
  product: Product,
  marketingIncrease: number,
  costReduction: number,
  priceChange: number
) {
  const newCost = product.cost * (1 - costReduction / 100);
  const newPrice = product.price * (1 + priceChange / 100);
  const demandMultiplier = 1 + (marketingIncrease / 100) * 0.5 - (priceChange / 100) * 0.3;
  const newUnits = Math.round(product.unitsSold * demandMultiplier);

  const currentProfit = (product.price - product.cost) * product.unitsSold;
  const newProfit = (newPrice - newCost) * newUnits;
  const profitChange = ((newProfit - currentProfit) / currentProfit) * 100;

  return {
    currentProfit,
    newProfit: Math.round(newProfit),
    profitChange: profitChange.toFixed(1),
    newUnits,
    newPrice: Math.round(newPrice),
    newCost: Math.round(newCost),
  };
}
