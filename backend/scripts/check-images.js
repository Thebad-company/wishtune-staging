// check-images.js — one-off: print image paths for beauty-party and love-shower
// node --env-file=.env scripts/check-images.js
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const { data } = await supabase
  .from('products')
  .select('id, title, category_id, image')
  .or('title.ilike.%beauty%party%,title.ilike.%love%shower%');

console.table(data);
