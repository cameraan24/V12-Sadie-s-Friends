/*
      # Create and Seed Products Table

      This migration accomplishes two main tasks:
      1. It creates the `products` table, which will store all information related to the items sold in the shop.
      2. It seeds the table with the initial two products that were previously hardcoded in the application.

      ## 1. New Table: `products`

      - **id** (text, primary key): Unique identifier for the product (e.g., 'custom-duck').
      - **name** (text): The display name of the product.
      - **price** (numeric): The current selling price.
      - **original_price** (numeric): The price before a sale (optional).
      - **rating** (numeric): The average user rating.
      - **review_count** (integer): The total number of reviews.
      - **show_on_homepage** (boolean): Whether to feature the product on the home page.
      - **images** (text[]): An array of URLs for product images.
      - **colors** (jsonb): JSON data for available colors.
      - **description** (jsonb): JSON data for the product description sections.
      - **details** (text[]): An array of strings for product detail bullet points.
      - **reviews** (jsonb): JSON data for customer reviews.
      - **created_at** (timestamptz): Timestamp of when the product was created.

      ## 2. Security

      - Row Level Security (RLS) is enabled on the `products` table.
      - Policies are dropped if they exist and then recreated to ensure this script can be run multiple times without error.
      - A policy is added to allow **public read access** (`SELECT`) for all users (anonymous and authenticated).
      - A second policy grants **full permissions** (`INSERT`, `UPDATE`, `DELETE`) to authenticated users (i.e., the admin).

      ## 3. Seeding

      - The two initial products ('Custom Crochet Duck' and 'Crochet Turtle Friend') are inserted into the table.
    */

    CREATE TABLE IF NOT EXISTS products (
      id text PRIMARY KEY,
      name text NOT NULL,
      price numeric(10, 2) NOT NULL,
      original_price numeric(10, 2),
      rating numeric(3, 2),
      review_count integer,
      show_on_homepage boolean DEFAULT false,
      images text[],
      colors jsonb,
      description jsonb,
      details text[],
      reviews jsonb,
      created_at timestamptz DEFAULT now()
    );

    ALTER TABLE products ENABLE ROW LEVEL SECURITY;

    -- Drop and recreate policies to ensure idempotency
    DROP POLICY IF EXISTS "Allow public read access to products" ON products;
    CREATE POLICY "Allow public read access to products"
      ON products
      FOR SELECT
      TO anon, authenticated
      USING (true);

    DROP POLICY IF EXISTS "Allow full access for authenticated users" ON products;
    CREATE POLICY "Allow full access for authenticated users"
      ON products
      FOR ALL
      TO authenticated
      USING (true)
      WITH CHECK (true);

    -- Seed initial data
    INSERT INTO products (id, name, price, original_price, rating, review_count, show_on_homepage, images, colors, description, details, reviews) VALUES
    ('custom-duck', 'Custom Crochet Duck', 20.00, 25.00, 4.9, 120, true, ARRAY['https://images.pexels.com/photos/7606116/pexels-photo-7606116.jpeg', 'https://images.pexels.com/photos/12758905/pexels-photo-12758905.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', 'https://images.pexels.com/photos/10590434/pexels-photo-10590434.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'], $$[{"name": "Yellow", "hex": "#FFD700"}, {"name": "Pink", "hex": "#FFC0CB"}, {"name": "Blue", "hex": "#87CEEB"}]$$::jsonb, $$[{"id": "d1", "type": "text", "content": "Sadie's specialty! Each duck is handcrafted with soft, high-quality yarn. Choose your favorite color combination for a one-of-a-kind duck that's perfect for cuddles or as a charming decoration."}]$$::jsonb, ARRAY['Handmade with 100% polyester yarn', 'Safety eyes for durability', 'Approximately 6 inches tall', 'Machine washable on gentle cycle'], $$[{"id": 1, "author": "Emily R.", "rating": 5, "date": "2023-08-15", "text": "Absolutely adorable and so well-made! The custom colors are perfect."}, {"id": 2, "author": "John D.", "rating": 4, "date": "2023-08-12", "text": "Great gift, my daughter loves it. A little smaller than I expected but very cute."}]$$::jsonb)
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO products (id, name, price, original_price, rating, review_count, show_on_homepage, images, colors, description, details, reviews) VALUES
    ('turtle-friend', 'Crochet Turtle Friend', 30.00, NULL, 5.0, 98, true, ARRAY['https://images.pexels.com/photos/6953376/pexels-photo-6953376.jpeg', 'https://images.pexels.com/photos/8479733/pexels-photo-8479733.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'], $$[{"name": "Green", "hex": "#90EE90"}, {"name": "Teal", "hex": "#008080"}, {"name": "Brown", "hex": "#A0522D"}]$$::jsonb, $$[{"id": "t1", "type": "text", "content": "An adorable turtle with a removable shell for extra fun! Customize the shell and body colors to create your perfect turtle companion. Made with love and durable yarn."}]$$::jsonb, ARRAY['Handmade with 100% cotton yarn', 'Removable shell feature', 'Approximately 8 inches long', 'Perfect for imaginative play'], $$[{"id": 1, "author": "Jessica P.", "rating": 5, "date": "2023-08-20", "text": "The quality is amazing, and the removable shell is such a clever touch. My son is obsessed!"}]$$::jsonb)
    ON CONFLICT (id) DO NOTHING;
