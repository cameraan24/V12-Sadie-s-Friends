/*
      # Add Customer Name to Orders

      This migration adds a dedicated `customer_name` column to the `orders` table. This provides a direct and reliable way to store and display the customer's name, which is preferable to parsing it from the nested `shipping_address` JSON object. This change was requested to improve the clarity of the admin orders page.

      ## 1. Changes

      - **Add `customer_name` column**: A new `text` column is added to the `orders` table to store the customer's name as provided by Stripe during checkout. It is nullable to support orders created before this column existed.

      ## 2. Security

      - No changes to RLS policies.
    */

    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'orders' AND column_name = 'customer_name'
      ) THEN
        ALTER TABLE orders ADD COLUMN customer_name text;
      END IF;
    END $$;