// list-products.js
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const { data, error } = await supabase.from('products').select('*');

if (error) {
  console.error(error);
} else {
  console.log(JSON.stringify(data, null, 2));
}
