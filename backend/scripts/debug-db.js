import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkLibrary() {
  console.log("Checking user_library table...");
  const { data, error } = await supabase.from("user_library").select("*");
  if (error) {
    console.error("Error fetching library:", error);
  } else {
    console.log("Total rows in user_library:", data?.length || 0);
    if (data) {
      data.forEach(row => {
        console.log(`- Email: ${row.email}, ItemID: ${row.item_id}, OrderID: ${row.order_id}, Title: ${row.title}`);
      });
    }
  }
  
  console.log("\nChecking products table...");
  const { data: products, error: pError } = await supabase.from("products").select("id, title, image_url, audio_url");
  if (pError) {
    console.error("Error fetching products:", pError);
  } else {
    console.log("Total products:", products?.length || 0);
    if (products) {
      products.forEach(p => {
        console.log(`- Product ID: ${p.id}, Title: ${p.title}`);
        console.log(`  Image: ${p.image_url}`);
        console.log(`  Audio: ${p.audio_url}`);
      });
    }
  }
}

checkLibrary();
