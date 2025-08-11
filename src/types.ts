export interface Product {
      id: string;
      created_at: string;
      name: string;
      description: string;
      price: number;
      images: string[];
      category: string;
      stock: number;
    }

    export interface OrderItem {
      id: string;
      quantity: number;
      color: string | null;
      price_at_purchase: number;
      products?: {
        name: string;
        images: string[];
      }
    }

    export interface Order {
      id: string;
      created_at: string;
      total_price: number;
      status: string;
      fulfillment_status: string;
      customer_email: string | null;
      customer_name: string | null;
      shipping_address: {
        line1: string;
        line2?: string | null;
        city: string;
        state: string;
        postal_code: string;
        country: string;
      } | null;
      order_items: OrderItem[];
      stripe_checkout_session_id?: string | null;
      tracking_number: string | null;
    }
