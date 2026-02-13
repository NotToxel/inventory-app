import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getOrders } from '../services/api';
import { Link } from 'react-router-dom';
import { ChevronRight, Package, Calendar, DollarSign, CheckCircle2 } from 'lucide-react';

export const OrdersPage: React.FC = () => {
    const { data: orders, isLoading } = useQuery({
        queryKey: ['orders'],
        queryFn: getOrders,
    });

    if (isLoading) return (
        <div className="space-y-4">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-8">Orders History</h1>
            {[...Array(5)].map((_, i) => (
                <div key={i} className="h-24 bg-white rounded-xl animate-pulse border border-slate-200" />
            ))}
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Orders History</h1>
                <p className="text-slate-500 mt-1">View and track your past orders.</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <ul className="divide-y divide-slate-100">
                    {orders?.map((order) => (
                        <li key={order.id} className="group hover:bg-slate-50 transition-colors duration-200">
                            <Link to={`/orders/${order.id}`} className="block px-6 py-5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-6">
                                        <div className="flex-shrink-0">
                                            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-200">
                                                <Package className="h-6 w-6" />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center gap-3 mb-1">
                                                <p className="text-lg font-semibold text-slate-900">
                                                    Order #{order.id}
                                                </p>
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                                                    <CheckCircle2 className="h-3 w-3 mr-1" />
                                                    Completed
                                                </span>
                                            </div>
                                            <div className="flex items-center text-sm text-slate-500 gap-4">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-4 w-4" />
                                                    {new Date(order.created_at).toLocaleDateString(undefined, {
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </span>
                                                <span className="w-1 h-1 bg-slate-300 rounded-full" />
                                                <span className="flex items-center gap-1">
                                                    {order.items.length} {order.items.length === 1 ? 'Item' : 'Items'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-0.5">Total</p>
                                            <p className="text-xl font-bold text-slate-900 tabular-nums">
                                                {(order.total_cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                                            </p>
                                        </div>
                                        <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-indigo-500 transform group-hover:translate-x-1 transition-all" />
                                    </div>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};
