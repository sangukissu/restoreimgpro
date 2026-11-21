import { createClient } from '@supabase/supabase-js';
import { lazy } from '@/lib/lazy';

export const supabaseAdmin = lazy(() =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
);
