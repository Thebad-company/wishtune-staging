// update-image-extensions.js
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function updateImages() {
  const { data: products, error } = await supabase.from('products').select('id, image');
  
  if (error) {
    console.error('Error fetching products:', error);
    return;
  }

  for (const product of products) {
    if (product.image && product.image.endsWith('.jpeg')) {
      const newPath = product.image.replace('.jpeg', '.png');
      const { error: updateError } = await supabase
        .from('products')
        .update({ image: newPath })
        .eq('id', product.id);
        
      if (updateError) {
        console.error(`Error updating product ${product.id}:`, updateError);
      } else {
        console.log(`Updated product ${product.id}: ${product.image} -> ${newPath}`);
      }
    }
  }
}

updateImages();
