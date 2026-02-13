import axios from 'axios';
import type { Product, Order } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
    baseURL: API_URL,
});

export const getProducts = async (search?: string, sort?: string) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (sort) params.append('sort', sort);

    const response = await api.get<Product[]>(`/products?${params.toString()}`);
    return response.data;
};

export const createProduct = async (data: Omit<Product, 'id' | 'created_at'>) => {
    const response = await api.post<Product>('/products', data);
    return response.data;
};

export const updateProduct = async (id: number, data: Partial<Pick<Product, 'price_cents' | 'stock_qty'>>) => {
    const response = await api.patch<Product>(`/products/${id}`, data);
    return response.data;
};

export const getOrders = async () => {
    const response = await api.get<Order[]>('/orders');
    return response.data;
};

export const getOrder = async (id: number) => {
    const response = await api.get<Order>(`/orders/${id}`);
    return response.data;
};

export const createOrder = async (items: { product_id: number; qty: number }[]) => {
    const response = await api.post<Order>('/orders', { items });
    return response.data;
};
