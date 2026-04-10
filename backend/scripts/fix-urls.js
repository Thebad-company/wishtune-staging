import { supabase } from '../src/config/supabase.js';

async function fixUrls() {
  console.log('Fetching products to fix URLs...');

  const { data: products, error } = await supabase.from('products').select('*');

  if (error) {
    console.error('Error fetching products:', error);
    return;
  }

  console.log(`Found ${products.length} products. Aligning URLs to final structure...`);

  for (const prod of products) {
    let needsUpdate = false;
    const updateData = {};

    const cleanUrl = (url, type) => {
      if (!url) return url;
      let path = url.replace(/http:\/\/127\.0\.0\.1:8787/g, '');
      
      // Remove '/categories/' prefix if present
      path = path.replace(/\/api\/media\/categories\//g, '/api/media/');
      
      // Ensure structure is /api/media/{type}/{category}/{file}
      // If we see /api/media/{category}/{type}/, we flip it
      const category = prod.category_id;
      if (category) {
        const wrongWay = `/api/media/${category}/${type}/`;
        const rightWay = `/api/media/${type}/${category}/`;
        path = path.replace(wrongWay, rightWay);
      }

      return path;
    };

    // 1. Clean image
    const newImage = cleanUrl(prod.image, 'images');
    if (newImage !== prod.image) {
      updateData.image = newImage;
      needsUpdate = true;
    }

    // 2. Clean experience
    if (prod.experience && typeof prod.experience === 'object') {
      const exp = { ...prod.experience };
      const newAudio = cleanUrl(exp.audio_url, 'songs');
      if (newAudio !== exp.audio_url) {
        exp.audio_url = newAudio;
        updateData.experience = exp;
        needsUpdate = true;
      }
    }

    if (needsUpdate) {
      console.log(`Updating ${prod.title}:`);
      if (updateData.image) console.log(`  Image: ${prod.image} -> ${updateData.image}`);
      if (updateData.experience) console.log(`  Audio: ${prod.experience.audio_url} -> ${updateData.experience.audio_url}`);

      const { error: updateError } = await supabase
        .from('products')
        .update(updateData)
        .eq('id', prod.id);

      if (updateError) {
        console.error(`  Failed to update:`, updateError);
      } else {
        console.log(`  Successfully updated.`);
      }
    }
  }

  console.log('\nURL Fix Script Finished.');
}

fixUrls().catch(console.error);
