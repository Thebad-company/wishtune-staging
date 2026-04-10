import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkImageUrls() {
  console.log('Checking product table structure...\n');
  
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .limit(3);
  
  if (error) {
    console.error('Error fetching products:', error);
    return;
  }
  
  console.log(`Found ${products.length} products:\n`);
  
  if (products.length > 0) {
    console.log('Available columns:', Object.keys(products[0]));
    console.log('\n');
  }
  
  products.forEach(p => {
    console.log(`Product:`, JSON.stringify(p, null, 2));
    console.log('');
  });
}

checkImageUrls();
