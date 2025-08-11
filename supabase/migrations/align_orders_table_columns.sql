/*
      # Align Orders Table with Application Code

      This migration updates the `orders` table to resolve inconsistencies between the database schema and the application code, specifically the Stripe webhook function. This fixes a critical bug where order totals were not being saved correctly, resulting in them appearing as $0.

      ## 1. Changes

      - **Rename `total_amount` to `total_price`**: The Stripe webhook was attempting to save to `total_price`, while the schema defined `total_amount`. This change aligns the schema with the code, ensuring order totals are saved correctly for all new orders.
      - **Rename `stripe_payment_intent_id` to `stripe_checkout_session_id`**: The webhook uses the Stripe Checkout Session ID for idempotency checks and record-keeping. The original schema used the Payment Intent ID. This change aligns the schema with the more appropriate identifier used in the code, preventing future issues.

      ## 2. Security

      - No changes to RLS policies. Existing policies will continue to function as expected on the renamed columns.
    */

    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'orders' AND column_name = 'total_amount'
      ) THEN
        ALTER TABLE orders RENAME COLUMN total_amount TO total_price;
      END IF;
    END $$;

    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'orders' AND column_name = 'stripe_payment_intent_id'
      ) THEN
        ALTER TABLE orders RENAME COLUMN stripe_payment_intent_id TO stripe_checkout_session_id;
      END IF;
    END $$;