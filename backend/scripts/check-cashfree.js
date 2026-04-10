// Using native fetch

const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID;
const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY;
const CASHFREE_ENV = process.env.CASHFREE_ENV || 'sandbox';

const orderId = process.argv[2];

if (!orderId) {
  console.error('Please provide an orderId: node scripts/check-cashfree.js WT-xxx');
  process.exit(1);
}

const getBaseUrl = () => {
  return CASHFREE_ENV === 'production' 
    ? "https://api.cashfree.com/pg" 
    : "https://sandbox.cashfree.com/pg";
};

async function checkCashfree() {
  console.log(`Checking Cashfree status for order: ${orderId} (${CASHFREE_ENV})...`);
  
  const response = await fetch(`${getBaseUrl()}/orders/${orderId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "x-api-version": "2023-08-01",
      "x-client-id": CASHFREE_APP_ID,
      "x-client-secret": CASHFREE_SECRET_KEY,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    console.error('❌ Error from Cashfree:', data);
  } else {
    console.log('✅ Cashfree Order Status:', data.order_status);
    console.log('Order Details:', JSON.stringify(data, null, 2));
  }
}

checkCashfree();
