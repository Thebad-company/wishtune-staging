import { supabase } from '../src/config/supabase.js';

async function testInsert() {
  const dummyProduct = {
    id: "test-id-123",
    category_id: "sleep",
    title: "Test Song",
    price: "₹999",
    price_value: 999,
    image: "test-image-url",
    description: "Test description",
    features: ["A", "B"],
    tags: ["X", "Y"],
    affirmations: ["Aff1", "Aff2"],
    experience: { feel: "calm" }
  };

  console.log("Attempting to insert test product...");
  const { data, error } = await supabase.from("products").insert(dummyProduct).select();
  
  if (error) {
    console.error("Insertion Failed:", JSON.stringify(error, null, 2));
  } else {
    console.log("Insertion Succeeded!", data);
    
    // Cleanup
    await supabase.from("products").delete().eq("id", "test-id-123");
  }
}

testInsert();
