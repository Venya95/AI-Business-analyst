
-- Admin can insert products for any user
CREATE POLICY "Admins can insert any product"
ON public.products FOR INSERT
TO public
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Admin can update any product
CREATE POLICY "Admins can update any product"
ON public.products FOR UPDATE
TO public
USING (has_role(auth.uid(), 'admin'::app_role));

-- Admin can delete any product
CREATE POLICY "Admins can delete any product"
ON public.products FOR DELETE
TO public
USING (has_role(auth.uid(), 'admin'::app_role));

-- Admin can insert revenue for any user
CREATE POLICY "Admins can insert any revenue"
ON public.monthly_revenue FOR INSERT
TO public
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Admin can update any revenue
CREATE POLICY "Admins can update any revenue"
ON public.monthly_revenue FOR UPDATE
TO public
USING (has_role(auth.uid(), 'admin'::app_role));

-- Admin can delete any revenue
CREATE POLICY "Admins can delete any revenue"
ON public.monthly_revenue FOR DELETE
TO public
USING (has_role(auth.uid(), 'admin'::app_role));

-- Admin can update any profile
CREATE POLICY "Admins can update any profile"
ON public.profiles FOR UPDATE
TO public
USING (has_role(auth.uid(), 'admin'::app_role));
