/*
      # Refine Orders Schema

      This migration updates the `orders` and `order_items` tables to better align with the data provided by the Stripe checkout session webhook. This simplifies the data insertion process.

      ## 1. Changes

      ### `orders` table
      - **RENAME COLUMN**: `total_amount` is renamed to `total_price` for consistency with the webhook logic.
      - **DROP COLUMN**: `customer_name` is removed. This information is available within the `shipping_address` JSONB field provided by Stripe.
      - **DROP COLUMN**: `stripe_payment_intent_id` is removed to simplify the schema. The order is implicitly linked to the payment via the checkout session.

      ### `order_items` table
      - **DROP COLUMN**: `price_at_purchase` is removed. While useful for historical auditing, it complicates the webhook logic. The total order price is already stored in the `orders` table, which is sufficient for this project's needs.

      ## 2. Security
      - No changes to RLS policies.
    */

    -- Update orders table
    ALTER TABLE public.orders RENAME COLUMN total_amount TO total_price;

    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'orders' AND column_name = 'customer_name'
      ) THEN
        ALTER TABLE public.orders DROP COLUMN customer_name;
      END IF;
    END $$;

    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'orders' AND column_name = 'stripe_payment_intent_id'
      ) THEN
        ALTER TABLE public.orders DROP COLUMN stripe_payment_intent_id;
      END IF;
    END $$;


    -- Update order_items table
    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'order_items' AND column_name = 'price_at_purchase'
      ) THEN
        ALTER TABLE public.order_items DROP COLUMN price_at_purchase;
      END IF;
    END $$;
