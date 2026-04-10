import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const orderId = 'WT-1774165954299';

async function fulfillManually() {
  console.log(`Starting manual fulfillment for ${orderId}...`);
  
  // 1. Get the pending order
  const { data: order, error: orderError } = await supabase
    .from('pending_orders')
    .select('*')
    .eq('id', orderId)
    .single();
    
  if (orderError || !order) {
    console.error('Order not found:', orderError);
    return;
  }
  
  console.log(`Order found for ${order.email}. Items:`, order.items.length);
  
  // 2. Record in library
  const libraryRows = order.items.map(item => ({
    email: order.email.toLowerCase(),
    order_id: orderId,
    item_id: item.id,
    title: item.title,
    delivery_url: item.deliveryUrl,
    quantity: item.quantity || 1,
    unit_price: item.unitPrice || 0,
    purchased_at: new Date().toISOString()
  }));
  
  const { error: libError } = await supabase.from('user_library').insert(libraryRows);
  if (libError) {
    console.error('Error recording library:', libError);
    return;
  }
  
  console.log('✅ Library recorded.');
  
  // 3. Update status
  const { error: updateError } = await supabase
    .from('pending_orders')
    .update({ 
      status: 'PAID',
      gateway_payment_id: 'MANUAL_FIX',
      raw_webhook_payload: { note: 'Manually fulfilled due to verification failure' }
    })
    .eq('id', orderId);
    
  if (updateError) {
    console.error('Error updating status:', updateError);
    return;
  }
  
  console.log('✅ Order status updated to PAID.');
  console.log('User should now be able to see their songs in "My Songs".');
}

fulfillManually();
