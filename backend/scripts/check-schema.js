import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkSchema() {
  console.log('Checking schema for pending_orders table...');
  const { data, error } = await supabase
    .from('pending_orders')
    .select('id, gateway_payment_id, raw_webhook_payload')
    .limit(1);

  if (error) {
    console.error('❌ Error selecting columns:', error.message);
    if (error.message.includes('column "gateway_payment_id" does not exist')) {
      console.log('⚠️  Confirmed: Column "gateway_payment_id" is MISSING.');
    }
  } else {
    console.log('✅ Columns exist and are accessible.');
    console.log('Sample data:', data);
  }
}

checkSchema();
