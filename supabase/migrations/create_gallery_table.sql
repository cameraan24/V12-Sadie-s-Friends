/*
      # Create gallery table

      This migration creates the `gallery` table to store images for the website's gallery section.

      1. New Tables
        - `gallery`
          - `id` (uuid, primary key): Unique identifier for each gallery image.
          - `src` (text): The URL source of the image.
          - `alt` (text): The alternative text for the image, for accessibility.
          - `position` (integer): A number to determine the display order of the images.
          - `created_at` (timestamptz): Timestamp of when the record was created.

      2. Security
        - Enables Row Level Security (RLS) on the `gallery` table.
        - **Public Read Access**: A policy is created to allow anyone (anonymous and authenticated users) to view the gallery images.
        - **Admin Write Access**: A policy is created to allow authenticated users (admins) to insert, update, and delete gallery images.
    */

    CREATE TABLE IF NOT EXISTS gallery (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      src text NOT NULL,
      alt text NOT NULL,
      "position" integer,
      created_at timestamptz DEFAULT now()
    );

    ALTER TABLE gallery ENABLE ROW LEVEL SECURITY;

    CREATE POLICY "Public can read gallery images"
      ON gallery
      FOR SELECT
      TO anon, authenticated
      USING (true);

    CREATE POLICY "Admins can manage gallery images"
      ON gallery
      FOR ALL
      TO authenticated
      USING (true);
