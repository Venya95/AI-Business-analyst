import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface UserProduct {
  id: string;
  user_id: string;
  productName: string;
  category: string;
  price: number;
  cost: number;
  unitsSold: number;
  revenue: number;
  marketingSpend: number;
  rating: number | null;
  region: string;
  profit: number;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
}

export function useUserProducts(userId?: string) {
  const { user } = useAuth();
  const effectiveUserId = userId || user?.id;
  const [products, setProducts] = useState<UserProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    if (!effectiveUserId) { setProducts([]); setLoading(false); return; }
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', effectiveUserId);
    if (data) {
      setProducts(data.map(d => ({
        id: d.id,
        user_id: d.user_id,
        productName: d.product_name,
        category: d.category,
        price: Number(d.price),
        cost: Number(d.cost),
        unitsSold: d.units_sold,
        revenue: Number(d.revenue) || Number(d.price) * d.units_sold,
        marketingSpend: Number(d.marketing_spend),
        rating: d.rating ? Number(d.rating) : null,
        region: d.region,
        profit: Number(d.profit) || (Number(d.price) - Number(d.cost)) * d.units_sold,
      })));
    }
    setLoading(false);
  }, [effectiveUserId]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const addProduct = async (product: Omit<UserProduct, 'id' | 'user_id' | 'revenue' | 'profit'>) => {
    if (!effectiveUserId) return null;
    const { data, error } = await supabase.from('products').insert({
      user_id: effectiveUserId,
      product_name: product.productName,
      category: product.category,
      price: product.price,
      cost: product.cost,
      units_sold: product.unitsSold,
      marketing_spend: product.marketingSpend,
      rating: product.rating,
      region: product.region,
    }).select().single();
    if (data) {
      await fetchProducts();
      return data;
    }
    return null;
  };

  const updateProduct = async (id: string, product: Partial<Omit<UserProduct, 'id' | 'user_id' | 'revenue' | 'profit'>>) => {
    const updateData: Record<string, unknown> = {};
    if (product.productName !== undefined) updateData.product_name = product.productName;
    if (product.category !== undefined) updateData.category = product.category;
    if (product.price !== undefined) updateData.price = product.price;
    if (product.cost !== undefined) updateData.cost = product.cost;
    if (product.unitsSold !== undefined) updateData.units_sold = product.unitsSold;
    if (product.marketingSpend !== undefined) updateData.marketing_spend = product.marketingSpend;
    if (product.rating !== undefined) updateData.rating = product.rating;
    if (product.region !== undefined) updateData.region = product.region;
    
    const { error } = await supabase.from('products').update(updateData).eq('id', id);
    if (!error) await fetchProducts();
    return !error;
  };

  const deleteProduct = async (id: string) => {
    await supabase.from('products').delete().eq('id', id);
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  return { products, addProduct, updateProduct, deleteProduct, loading, refetch: fetchProducts };
}

export function useUserRevenue(userId?: string) {
  const { user } = useAuth();
  const effectiveUserId = userId || user?.id;
  const [revenue, setRevenue] = useState<MonthlyRevenue[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRevenue = useCallback(async () => {
    if (!effectiveUserId) { setRevenue([]); setLoading(false); return; }
    const { data } = await supabase
      .from('monthly_revenue')
      .select('*')
      .eq('user_id', effectiveUserId);
    if (data) {
      setRevenue(data.map(d => ({ month: d.month, revenue: Number(d.revenue) })));
    }
    setLoading(false);
  }, [effectiveUserId]);

  useEffect(() => { fetchRevenue(); }, [fetchRevenue]);

  const addMonth = async (month: string, amount: number) => {
    if (!effectiveUserId) return;
    // Upsert: if month exists, update it
    const { data: existing } = await supabase
      .from('monthly_revenue')
      .select('id')
      .eq('user_id', effectiveUserId)
      .eq('month', month)
      .maybeSingle();

    if (existing) {
      await supabase.from('monthly_revenue').update({ revenue: amount }).eq('id', existing.id);
    } else {
      await supabase.from('monthly_revenue').insert({ user_id: effectiveUserId, month, revenue: amount });
    }
    await fetchRevenue();
  };

  const deleteMonth = async (month: string) => {
    if (!effectiveUserId) return;
    await supabase.from('monthly_revenue').delete().eq('user_id', effectiveUserId).eq('month', month);
    setRevenue(prev => prev.filter(r => r.month !== month));
  };

  return { revenue, addMonth, deleteMonth, setRevenue, loading, refetch: fetchRevenue };
}
