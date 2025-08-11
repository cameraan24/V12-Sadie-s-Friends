/*
      # Add Stripe Session ID to Orders

      This migration adds a new column to the `orders` table to store the Stripe Checkout Session ID.

      ## 1. Changes

      ### `orders` table
      - **ADD COLUMN**: `stripe_checkout_session_id` (text, unique). This column links an order directly to a Stripe Checkout Session. It is essential for the new webhook logic to create an order after payment and to ensure idempotency (preventing duplicate orders from multiple webhook events).

      ## 2. Security
      - No changes to RLS policies.
    */

    -- Add the Stripe Checkout Session ID column to the orders table for idempotency
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'orders' AND column_name = 'stripe_checkout_session_id'
      ) THEN
        ALTER TABLE public.orders ADD COLUMN stripe_checkout_session_id TEXT;
      END IF;
    END $$;

    -- Add a unique constraint to the new column to prevent duplicate orders
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'orders_stripe_checkout_session_id_key' AND conrelid = 'public.orders'::regclass
      ) THEN
        ALTER TABLE public.orders ADD CONSTRAINT orders_stripe_checkout_session_id_key UNIQUE (stripe_checkout_session_id);
      END IF;
    END $$;
