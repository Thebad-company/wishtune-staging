import { supabase } from "./src/config/supabase.js";

async function check() {
  const { data, error } = await supabase.from('products').select('*').limit(5);
  if (error) {
    console.error("Error:", error);
  } else {
    console.log("Recent Products:");
    console.log(JSON.stringify(data, null, 2));
  }
  process.exit(0);
}

check();
