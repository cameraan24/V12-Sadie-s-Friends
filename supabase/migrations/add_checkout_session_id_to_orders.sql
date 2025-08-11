/*
      # Add Checkout Session ID to Orders Table

      This migration updates the `orders` table to properly integrate with the Stripe webhook.

      ## 1. Changes

      ### `orders` table
      - **ADD COLUMN**: `stripe_checkout_session_id` (text, unique). This column is added to store the unique ID from the Stripe Checkout Session. It serves as a reliable link to the Stripe transaction and prevents duplicate order creation if webhooks are re-sent. The previous `stripe_payment_intent_id` was removed in a prior migration to simplify the schema in favor of this approach.

      ## 2. Security
      - No changes to RLS policies.
    */

    -- Add stripe_checkout_session_id column if it doesn't exist
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'orders' AND column_name = 'stripe_checkout_session_id'
      ) THEN
        ALTER TABLE public.orders ADD COLUMN stripe_checkout_session_id TEXT UNIQUE;
      END IF;
    END $$;
