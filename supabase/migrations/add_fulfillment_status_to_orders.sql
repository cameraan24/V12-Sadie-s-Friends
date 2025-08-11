/*
      # Add Fulfillment Status to Orders

      This migration enhances the `orders` table to support manual order fulfillment tracking from the admin panel.

      ## 1. Changes

      ### `orders` table
      - A new column `fulfillment_status` has been added.
        - **Type**: `text`
        - **Constraints**: `NOT NULL`
        - **Default Value**: `'Processing'`
      - This allows admins to track the state of an order after payment, from processing to delivery.

      ## 2. Security
      - No changes to RLS policies are needed. The existing admin policies grant full access, which will cover this new column.
    */

    ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS fulfillment_status TEXT NOT NULL DEFAULT 'Processing';