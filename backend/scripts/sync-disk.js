import fs from 'node:fs';
import path from 'node:path';
import { supabase } from '../src/config/supabase.js';

async function syncToDisk() {
  console.log('Fetching products to sync with disk files...');

  const { data: products, error } = await supabase.from('products').select('*');
  if (error) {
    console.error('Error fetching products:', error);
    return;
  }

  const storageBase = path.join(process.cwd(), 'storage');

  for (const prod of products) {
    const category = prod.category_id;
    if (!category) continue;

    const needsUpdate = {};
    const titleSlug = prod.title.toLowerCase()
      .replace(/ mixtape/gi, '')
      .replace(/ session/gi, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    // 1. Find IMAGE
    const imageDir = path.join(storageBase, 'images', category);
    if (fs.existsSync(imageDir)) {
      const files = fs.readdirSync(imageDir);
      // Look for a file that starts with the title slug
      const found = files.find(f => f.toLowerCase().includes(titleSlug));
      if (found) {
        const newImagePath = `/api/media/images/${category}/${found}`;
        if (prod.image !== newImagePath) {
          needsUpdate.image = newImagePath;
        }
      }
    }

    // 2. Find AUDIO
    const songsDir = path.join(storageBase, 'songs', category);
    if (fs.existsSync(songsDir)) {
      const files = fs.readdirSync(songsDir);
      const found = files.find(f => f.toLowerCase().includes(titleSlug) && f.endsWith('.mp3'));
      if (found) {
        const newAudioPath = `/api/media/songs/${category}/${found}`;
        const currentAudio = prod.experience?.audio_url;
        if (currentAudio !== newAudioPath) {
          needsUpdate.experience = {
            ...(prod.experience || {}),
            audio_url: newAudioPath
          };
        }
      }
    }

    if (Object.keys(needsUpdate).length > 0) {
      console.log(`Syncing ${prod.title}:`);
      if (needsUpdate.image) console.log(`  Img: ${needsUpdate.image}`);
      if (needsUpdate.experience) console.log(`  Aud: ${needsUpdate.experience.audio_url}`);

      const { error: updateError } = await supabase
        .from('products')
        .update(needsUpdate)
        .eq('id', prod.id);

      if (updateError) {
        console.error(`  Failed:`, updateError);
      } else {
      }
    }
  }
  // 3. FIX USER LIBRARY
  console.log('\nFetching user library to fix delivery URLs...');
  const { data: library, error: libError } = await supabase.from('user_library').select('*');
  if (libError) {
    console.error('Error fetching library:', libError);
  } else {
    for (const entry of library) {
      const prod = products.find(p => p.id === entry.item_id);
      if (!prod) continue;

      const correctUrl = prod.experience?.audio_url;
      if (correctUrl && entry.delivery_url !== correctUrl) {
        console.log(`Syncing Library for ${entry.email}: ${entry.title} -> ${correctUrl}`);
        await supabase.from('user_library').update({ delivery_url: correctUrl }).eq('id', entry.id);
      }
    }
  }

  console.log('\nDisk Sync Finished.');
}

syncToDisk().catch(console.error);
