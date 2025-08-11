/*
      # Create Orders and Order Items Tables

      This migration sets up the foundational schema for handling customer orders, which is a prerequisite for Stripe integration.

      ## 1. New Tables

      ### `orders`
      This table stores the top-level information for each order.

      - **id** (uuid, primary key): A unique identifier for the order.
      - **total_amount** (numeric): The final total cost of the order.
      - **status** (text): The current status of the order (e.g., 'pending', 'completed', 'shipped'). Defaults to 'pending'.
      - **customer_name** (text): The name of the customer.
      - **customer_email** (text): The email of the customer.
      - **shipping_address** (jsonb): The customer's shipping address, stored as a JSON object.
      - **stripe_payment_intent_id** (text): The unique ID from Stripe for the payment, used to link the order to the transaction and prevent duplicates.
      - **created_at** (timestamptz): Timestamp of when the order was created.

      ### `order_items`
      This table stores the individual line items for each order.

      - **id** (uuid, primary key): A unique identifier for the line item.
      - **order_id** (uuid): A foreign key that links this item to a specific order in the `orders` table.
      - **product_id** (text): A foreign key that links to the specific product in the `products` table.
      - **quantity** (integer): How many of this item were purchased.
      - **price_at_purchase** (numeric): The price of a single unit at the time of purchase. This is crucial for historical accuracy, as product prices may change over time.
      - **color** (text): The specific color variant chosen by the customer.

      ## 2. Security

      - Row Level Security (RLS) is enabled on both tables.
      - **Admin Access**: Policies are added to give authenticated users (admins) full access to view and manage all orders and order items.
      - **No Public Access**: There are no policies allowing public or anonymous users to read from these tables directly. Access for creating orders will be handled securely through Supabase Edge Functions using service-level permissions.
    */

    -- Create the orders table
    CREATE TABLE IF NOT EXISTS orders (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      total_amount numeric(10, 2) NOT NULL,
      status text NOT NULL DEFAULT 'pending',
      customer_name text,
      customer_email text,
      shipping_address jsonb,
      stripe_payment_intent_id text UNIQUE,
      created_at timestamptz DEFAULT now()
    );

    -- Create the order_items table
    CREATE TABLE IF NOT EXISTS order_items (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id text NOT NULL REFERENCES products(id),
      quantity integer NOT NULL,
      price_at_purchase numeric(10, 2) NOT NULL,
      color text
    );

    -- Enable RLS
    ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
    ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

    -- RLS Policies for Admins
    CREATE POLICY "Admins can manage all orders"
      ON orders
      FOR ALL
      TO authenticated
      USING (true);

    CREATE POLICY "Admins can manage all order items"
      ON order_items
      FOR ALL
      TO authenticated
      USING (true);
