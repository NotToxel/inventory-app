import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getOrder } from '../services/api';
import { ArrowLeft, Calendar, Package, Receipt, CheckCircle2 } from 'lucide-react';
import clsx from 'clsx';

export const OrderDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const orderId = Number(id);

    const { data: order, isLoading, error } = useQuery({
        queryKey: ['order', orderId],
        queryFn: () => getOrder(orderId),
        enabled: !isNaN(orderId),
    });

    if (isLoading) return <div className="p-8 text-center text-slate-500 animate-pulse">Loading order details...</div>;
    if (error || !order) return (
        <div className="p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
                <Receipt className="h-8 w-8 text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Order not found</h2>
            <Link to="/orders" className="text-indigo-600 hover:text-indigo-800 mt-2 inline-block font-medium">Return to orders</Link>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-4">
                    <Link
                        to="/orders"
                        className="p-2 -ml-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
                    >
                        <ArrowLeft className="h-6 w-6" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                            Order #{order.id}
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                                <CheckCircle2 className="h-3 w-3 mr-1" /> Completed
                            </span>
                        </h1>
                        <div className="flex items-center gap-2 text-slate-500 mt-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(order.created_at).toLocaleString(undefined, {
                                dateStyle: 'full',
                                timeStyle: 'short'
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main: Items List */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <h3 className="font-semibold text-slate-900">Order Items</h3>
                            <span className="text-xs font-medium text-slate-500 bg-slate-200 px-2 py-1 rounded-full">{order.items.length} items</span>
                        </div>
                        <ul className="divide-y divide-slate-100">
                            {order.items.map((item) => (
                                <li key={item.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                                            <Package className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-slate-900">{item.product?.name || `Product #${item.product_id}`}</p>
                                            <p className="text-sm text-slate-500">Qty: {item.qty}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-medium text-slate-900">
                                            {((item.price_at_purchase * item.qty) / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                                        </p>
                                        <p className="text-xs text-slate-400">
                                            {(item.price_at_purchase / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })} each
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Sidebar: Summary */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sticky top-24">
                        <h3 className="font-semibold text-slate-900 mb-6 flex items-center gap-2">
                            <Receipt className="h-5 w-5 text-indigo-600" />
                            Order Summary
                        </h3>

                        <dl className="space-y-4 text-sm">
                            <div className="flex justify-between text-slate-500">
                                <dt>Subtotal</dt>
                                <dd>{(order.total_cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</dd>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <dt>Shipping</dt>
                                <dd>Free</dd>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <dt>Taxes</dt>
                                <dd>$0.00</dd>
                            </div>

                            <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-slate-900 font-bold text-lg">
                                <dt>Total</dt>
                                <dd>{(order.total_cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</dd>
                            </div>
                        </dl>

                        <div className="mt-6 flex gap-3">
                            <button className="flex-1 py-2 px-4 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition-colors">
                                Print Invoice
                            </button>
                            <button className="flex-1 py-2 px-4 bg-indigo-600 rounded-lg text-white font-medium hover:bg-indigo-700 transition-colors">
                                Reorder
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
