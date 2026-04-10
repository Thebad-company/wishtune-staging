import { supabase } from '../src/config/supabase.js';

async function checkUrls() {
  console.log('--- Checking User Library URLs in Database ---');
  
  const { data: library, error } = await supabase
    .from('user_library')
    .select('*')
    .limit(5);

  if (error) {
    console.error('Error fetching library:', error);
    return;
  }

  library.forEach(item => {
    console.log(JSON.stringify(item, null, 2));
  });
  
  process.exit(0);
}

checkUrls();
