export interface Product {
    id: number;
    name: string;
    sku: string;
    price_cents: number;
    stock_qty: number;
    created_at: string;
}

export interface OrderItem {
    id: number;
    order_id: number;
    product_id: number;
    qty: number;
    price_at_purchase: number;
    product?: Product;
}

export interface Order {
    id: number;
    created_at: string;
    items: OrderItem[];
    total_cents: number;
}
