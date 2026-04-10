// Script to check what's in the user library
// Usage: node scripts/check-library.js <email>

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const email = process.argv[2];

if (!email) {
  console.error('Usage: node scripts/check-library.js <email>');
  process.exit(1);
}

async function checkLibrary() {
  console.log(`\nChecking library for: ${email}\n`);
  
  // Check user_library table
  const { data: libraryData, error: libraryError } = await supabase
    .from('user_library')
    .select('*')
    .eq('email', email.toLowerCase());

  if (libraryError) {
    console.error('Error querying library:', libraryError);
  } else {
    console.log('📚 User Library Items:', libraryData.length);
    if (libraryData.length > 0) {
      libraryData.forEach(item => {
        console.log(`  - ${item.title} (${item.item_id}) - Order: ${item.order_id}`);
      });
    } else {
      console.log('  (empty)');
    }
  }

  // Check pending_orders table
  const { data: ordersData, error: ordersError } = await supabase
    .from('pending_orders')
    .select('*')
    .eq('email', email.toLowerCase())
    .order('created_at', { ascending: false })
    .limit(5);

  if (ordersError) {
    console.error('\nError querying orders:', ordersError);
  } else {
    console.log('\n📦 Recent Orders:', ordersData.length);
    if (ordersData.length > 0) {
      ordersData.forEach(order => {
        console.log(`  - ${order.id} - Status: ${order.status} - Amount: ₹${order.amount}`);
        console.log(`    Items: ${order.items?.length || 0}`);
      });
    } else {
      console.log('  (none)');
    }
  }

  console.log('\n');
}

checkLibrary();
