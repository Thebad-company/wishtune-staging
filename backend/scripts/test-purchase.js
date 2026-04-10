// Test script to manually record a purchase in the database
// Usage: node scripts/test-purchase.js <email> <orderId>

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const email = process.argv[2];
const orderId = process.argv[3] || `WT-TEST-${Date.now()}`;

if (!email) {
  console.error('Usage: node scripts/test-purchase.js <email> [orderId]');
  process.exit(1);
}

const items = [
  {
    id: 'sleep',
    title: 'Sleep Mixtape',
    deliveryUrl: 'http://127.0.0.1:8787/api/library/stream/sleep-mixtape.mp3',
    quantity: 1,
    unitPrice: 2499
  }
];

async function recordTestPurchase() {
  console.log(`Recording test purchase for ${email}...`);
  
  const libraryRows = items.map(item => ({
    email: email.toLowerCase(),
    order_id: orderId,
    item_id: item.id,
    title: item.title,
    delivery_url: item.deliveryUrl,
    quantity: item.quantity,
    unit_price: item.unitPrice,
    purchased_at: new Date().toISOString()
  }));

  const { data, error } = await supabase
    .from('user_library')
    .insert(libraryRows)
    .select();

  if (error) {
    console.error('Error recording purchase:', error);
    process.exit(1);
  }

  console.log('✅ Purchase recorded successfully!');
  console.log('Items:', data);
  console.log('\nNow try playing the song in /my-songs page');
}

recordTestPurchase();
