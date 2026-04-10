// fix-broken-images.js
// node --env-file=.env scripts/fix-broken-images.js
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const fixes = [
  {
    id: '9844fe2f-76f1-4645-aa49-5cb3977b8fae', // Love Shower Mixtape
    image: '/api/media/images/shower/love-shower-mixtape.jpeg',
  },
  {
    id: 'c1a4c717-f9e4-4033-b666-bf7043660d31', // Beauty Party Mixtape
    image: '/api/media/images/party/beauty-party-mixtape.jpeg',
  },
];

for (const fix of fixes) {
  const { data, error } = await supabase
    .from('products')
    .update({ image: fix.image })
    .eq('id', fix.id)
    .select('title, image');

  if (error) {
    console.error(`❌ ${fix.id}:`, error.message);
  } else {
    console.log(`✅ ${data[0].title}: image → ${data[0].image}`);
  }
}

console.log('\nDone!');
