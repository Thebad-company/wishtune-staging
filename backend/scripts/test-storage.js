import { supabase } from '../src/config/supabase.js';

async function setupBucket() {
  const bucketName = "wishtune-assets";
  console.log(`Checking for bucket '${bucketName}'...`);
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  
  if (listError) {
    console.error("Error listing buckets:", listError.message);
    return;
  }

  const exists = buckets.some(b => b.name === bucketName);
  
  if (!exists) {
    console.log(`Bucket not found. Creating '${bucketName}' as a public bucket...`);
    const { data, error } = await supabase.storage.createBucket(bucketName, {
      public: true
    });
    
    if (error) {
      console.error("Failed to create bucket:", error.message);
    } else {
      console.log("Bucket created successfully!");
    }
  } else {
    console.log(`Bucket '${bucketName}' already exists.`);
  }
}

setupBucket();
