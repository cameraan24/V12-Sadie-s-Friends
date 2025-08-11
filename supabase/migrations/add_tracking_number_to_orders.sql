/*
  # Add Tracking Number to Orders

  This migration adds a tracking number field to the `orders` table to store shipping information when an order is fulfilled.

  1. Changes
    - Adds a `tracking_number` column of type `text` to the `orders` table. This column is nullable as it will only be populated for shipped orders.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'tracking_number'
  ) THEN
    ALTER TABLE "public"."orders" ADD COLUMN "tracking_number" text;
  END IF;
END $$;
