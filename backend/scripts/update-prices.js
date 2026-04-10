// update-prices.js
// Run with: node --env-file=.env scripts/update-prices.js
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const priceUpdates = [
  // Sleep mixtapes: original Rs.9,999 → sale Rs.2,499
  { category_id: 'sleep',  price: 'Rs. 2,499', original_price: 'Rs. 9,999', price_value: 2499 },
  // Party mixtapes: original Rs.6,000 → sale Rs.1,999
  { category_id: 'party',  price: 'Rs. 1,999', original_price: 'Rs. 6,000', price_value: 1999 },
  // Shower mixtapes: original Rs.4,000 → sale Rs.999
  { category_id: 'shower', price: 'Rs. 999',   original_price: 'Rs. 4,000', price_value:  999 },
];

async function run() {
  // First, show current products
  const { data: current } = await supabase
    .from('products')
    .select('id, category_id, title, price, original_price')
    .order('category_id');

  console.log('\nCurrent products:');
  console.table(current);

  for (const update of priceUpdates) {
    const { data, error } = await supabase
      .from('products')
      .update({
        price: update.price,
        original_price: update.original_price,
        price_value: update.price_value,
      })
      .eq('category_id', update.category_id)
      .select('id, title, price, original_price');

    if (error) {
      console.error(`❌ Error updating ${update.category_id}:`, error.message);
    } else {
      console.log(`\n✅ Updated ${update.category_id} (${data.length} product(s)):`);
      data.forEach(p => console.log(`   ${p.title}: ${p.original_price} → ${p.price}`));
    }
  }

  console.log('\nDone! ✨');
}

run().catch(console.error);
