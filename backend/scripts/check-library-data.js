import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkLibraryData() {
  console.log('Checking user_library data...\n');
  
  // Get all library items
  const { data: library, error } = await supabase
    .from('user_library')
    .select('*')
    .limit(10);
  
  if (error) {
    console.error('Error fetching library:', error);
    return;
  }
  
  console.log(`Found ${library.length} library items:\n`);
  
  library.forEach(item => {
    console.log(`Library Item:`);
    console.log(`  Email: ${item.email}`);
    console.log(`  Item ID: ${item.item_id}`);
    console.log(`  Title: ${item.title}`);
    console.log(`  Order ID: ${item.order_id}`);
    console.log('');
  });
  
  // Check products
  console.log('\nChecking products table...\n');
  const { data: products } = await supabase
    .from('products')
    .select('id, title, category_id');
  
  console.log('Available product IDs:');
  products.forEach(p => {
    console.log(`  ${p.id} -> ${p.title} (category: ${p.category_id})`);
  });
}

checkLibraryData();
