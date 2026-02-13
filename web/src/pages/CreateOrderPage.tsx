import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProducts, createOrder } from '../services/api';
import { useNavigate } from 'react-router-dom';
import type { Product } from '../types';
import { Plus, Minus, Trash2, ShoppingCart, Search, Package, ArrowRight } from 'lucide-react';
import clsx from 'clsx';

export const CreateOrderPage: React.FC = () => {
    const navigate = useNavigate();
    const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
    const [search, setSearch] = useState('');
    const queryClient = useQueryClient();

    const { data: products } = useQuery({
        queryKey: ['products', search],
        queryFn: () => getProducts(search),
    });

    const createOrderMutation = useMutation({
        mutationFn: (items: { product_id: number; qty: number }[]) => createOrder(items),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            queryClient.invalidateQueries({ queryKey: ['products'] });
            navigate('/orders');
        },
        onError: (error: any) => {
            alert(error.response?.data?.error || 'Failed to create order');
        }
    });

    const addToCart = (product: Product) => {
        setCart((prev) => {
            const existing = prev.find((item) => item.product.id === product.id);
            if (existing) {
                return prev.map((item) =>
                    item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item
                );
            }
            return [...prev, { product, qty: 1 }];
        });
    };

    const removeFromCart = (productId: number) => {
        setCart((prev) => prev.filter((item) => item.product.id !== productId));
    };

    const updateQty = (productId: number, delta: number) => {
        setCart((prev) =>
            prev.map((item) => {
                if (item.product.id === productId) {
                    const newQty = item.qty + delta;
                    return newQty > 0 ? { ...item, qty: newQty } : item;
                }
                return item;
            })
        );
    };

    const total = cart.reduce((sum, item) => sum + item.product.price_cents * item.qty, 0);

    const handleSubmit = () => {
        const items = cart.map((item) => ({
            product_id: item.product.id,
            qty: item.qty,
        }));
        createOrderMutation.mutate(items);
    };

    return (
        <div className="flex flex-col lg:flex-row gap-8 h-[calc(100vh-8rem)]">
            {/* Left: Product Selection */}
            <div className="flex-1 flex flex-col min-h-0">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-slate-900">New Order</h1>
                    <p className="text-slate-500">Select products to add to current order.</p>
                </div>

                <div className="relative mb-6">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                        type="text"
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                        placeholder="Search products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-3">
                    {products?.map((product) => (
                        <div
                            key={product.id}
                            onClick={() => product.stock_qty > 0 && addToCart(product)}
                            className={clsx(
                                "group p-4 bg-white border rounded-xl transition-all duration-200 flex items-center gap-4 cursor-pointer relative overflow-hidden",
                                product.stock_qty > 0
                                    ? "hover:border-indigo-300 hover:shadow-md border-slate-200"
                                    : "opacity-60 grayscale cursor-not-allowed border-slate-100 bg-slate-50"
                            )}
                        >
                            <div className={clsx(
                                "p-3 rounded-lg",
                                product.stock_qty > 0 ? "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors" : "bg-slate-200 text-slate-500"
                            )}>
                                <Package className="h-6 w-6" />
                            </div>

                            <div className="flex-1">
                                <h3 className="font-semibold text-slate-900">{product.name}</h3>
                                <p className="text-xs text-slate-500 font-mono">{product.sku}</p>
                            </div>

                            <div className="text-right">
                                <div className="font-bold text-slate-900">
                                    {(product.price_cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                                </div>
                                <div className={clsx("text-xs font-medium mt-1",
                                    product.stock_qty > 10 ? "text-emerald-600" :
                                        product.stock_qty > 0 ? "text-amber-600" : "text-red-500"
                                )}>
                                    {product.stock_qty} in stock
                                </div>
                            </div>

                            {product.stock_qty > 0 && (
                                <button className="p-2 text-indigo-600 bg-indigo-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity absolute right-4 top-1/2 -translate-y-1/2 lg:static lg:opacity-100 lg:translate-y-0 lg:bg-transparent lg:text-slate-300 lg:hover:text-indigo-600">
                                    <Plus className="h-5 w-5" />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Right: Cart Summary */}
            <div className="w-full lg:w-96 flex flex-col h-full">
                <div className="bg-white rounded-2xl shadow-xl border border-slate-100 flex flex-col h-full overflow-hidden">
                    <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                        <div className="flex items-center gap-2 text-slate-900 mb-1">
                            <ShoppingCart className="h-5 w-5 text-indigo-600" />
                            <h2 className="font-bold text-lg">Current Order</h2>
                        </div>
                        <p className="text-sm text-slate-500">{cart.length} items in cart</p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                                <div className="p-4 bg-slate-50 rounded-full">
                                    <ShoppingCart className="h-8 w-8 opacity-50" />
                                </div>
                                <p className="text-sm">Your cart is empty</p>
                            </div>
                        ) : (
                            cart.map((item) => (
                                <div key={item.product.id} className="flex gap-3 items-start animate-in slide-in-from-right-4 duration-300">
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-slate-900">{item.product.name}</p>
                                        <p className="text-xs text-slate-500">
                                            {(item.product.price_cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })} × {item.qty}
                                        </p>
                                        {item.qty >= item.product.stock_qty && (
                                            <p className="text-xs text-amber-600 font-medium mt-1">Max stock reached</p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1 bg-slate-50 rounded-lg border border-slate-200 p-1">
                                        <button
                                            onClick={() => updateQty(item.product.id, -1)}
                                            className="p-1 hover:bg-white hover:shadow-sm rounded transition-all text-slate-600"
                                        >
                                            <Minus className="h-3 w-3" />
                                        </button>
                                        <span className="w-6 text-center text-xs font-semibold tabular-nums">{item.qty}</span>
                                        <button
                                            onClick={() => updateQty(item.product.id, 1)}
                                            className="p-1 hover:bg-white hover:shadow-sm rounded transition-all text-slate-600 disabled:opacity-30"
                                            disabled={item.qty >= item.product.stock_qty}
                                        >
                                            <Plus className="h-3 w-3" />
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => removeFromCart(item.product.id)}
                                        className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="p-6 bg-slate-50 border-t border-slate-200 space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-slate-500">Total</span>
                            <span className="text-2xl font-bold text-slate-900">
                                {(total / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                            </span>
                        </div>

                        <button
                            onClick={handleSubmit}
                            disabled={cart.length === 0 || createOrderMutation.isPending}
                            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200"
                        >
                            {createOrderMutation.isPending ? 'Processing...' : (
                                <>
                                    Complete Order
                                    <ArrowRight className="h-4 w-4" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
