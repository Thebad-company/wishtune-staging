import { supabase } from '../src/config/supabase.js';
import { products, categories } from '../../frontend/src/data/products.js';

async function migrate() {
  console.log('Starting Supabase migration...');

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Cannot run migration.');
    process.exit(1);
  }

  // 1. Inform the user to create the tables manually via SQL Editor since Supabase auto-creation requires RPC or direct PG connection.
  console.log('--- SQL SCHEMA INSTRUCTIONS ---');
  console.log(`
Please make sure the following tables exist in your Supabase project:
You can run this in the Supabase SQL Editor:

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  category_id TEXT REFERENCES categories(id),
  title TEXT NOT NULL,
  price TEXT NOT NULL,
  original_price TEXT,
  price_value NUMERIC NOT NULL,
  image TEXT,
  description TEXT,
  reviews NUMERIC,
  features TEXT[],
  tags TEXT[],
  affirmations TEXT[],
  experience JSONB,
  faqs JSONB
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE,
  verified_at TIMESTAMP WITH TIME ZONE,
  last_login_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  source TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS email_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id TEXT NOT NULL,
  email TEXT NOT NULL,
  provider TEXT,
  status TEXT,
  sent_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS pending_orders (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  items JSONB NOT NULL,
  status TEXT DEFAULT 'PENDING',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS user_library (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  order_id TEXT,
  item_id TEXT,
  title TEXT,
  delivery_url TEXT,
  quantity INTEGER,
  unit_price NUMERIC,
  purchased_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS auth_codes (
  email TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  expires_at_ms BIGINT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Index for fast email lookups and cleanup of expired codes
CREATE INDEX IF NOT EXISTS idx_auth_codes_expires_at ON auth_codes (expires_at_ms);

-- Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE auth_codes ENABLE ROW LEVEL SECURITY;

-- Create Policies
-- 1. Public can read products and categories
CREATE POLICY "Public profiles are viewable by everyone." ON categories FOR SELECT USING (true);
CREATE POLICY "Public products are viewable by everyone." ON products FOR SELECT USING (true);

-- 2. Only Service Role can insert/update/delete (managed securely by your backend)
-- No explicit policies needed for service_role as it bypasses RLS
  `);
  console.log('-------------------------------');

  // Seed Categories
  console.log('\nSeeding categories...');
  for (const cat of Object.values(categories)) {
    const { data, error } = await supabase
      .from('categories')
      .upsert({ id: cat.id, title: cat.title, subtitle: cat.subtitle });

    if (error) {
      console.error(`Error inserting category ${cat.id}:`, error);
    } else {
      console.log(`Successfully seeded category: ${cat.id}`);
    }
  }

  // Seed Products
  console.log('\nSeeding products...');
  for (const prod of products) {
    const { data, error } = await supabase
      .from('products')
      .upsert({
        id: prod.id,
        category_id: prod.categoryId,
        title: prod.title,
        price: prod.price,
        price_value: prod.priceValue,
        image: prod.image,
        description: prod.description,
        reviews: prod.reviews,
        features: prod.features,
        tags: prod.tags,
        affirmations: prod.affirmations,
        experience: prod.experience,
        faqs: prod.faqs
      });

    if (error) {
      console.error(`Error inserting product ${prod.id}:`, error);
    } else {
      console.log(`Successfully seeded product: ${prod.id}`);
    }
  }

  console.log('\nMigration script finished.');
}

migrate().catch(console.error);
