import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProducts, updateProduct, createProduct } from '../services/api';
import { Search, Plus, Edit2, Save, X, Package, DollarSign, Box } from 'lucide-react';
import type { Product } from '../types';
import clsx from 'clsx';

export const ProductsPage: React.FC = () => {
    const [search, setSearch] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editForm, setEditForm] = useState<{ price: number; stock: number }>({ price: 0, stock: 0 });
    const [isCreating, setIsCreating] = useState(false);
    const [createForm, setCreateForm] = useState({ name: '', sku: '', price_cents: 0, stock_qty: 0 });

    const queryClient = useQueryClient();

    const { data: products, isLoading } = useQuery({
        queryKey: ['products', search],
        queryFn: () => getProducts(search),
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: Partial<Product> }) => updateProduct(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            setEditingId(null);
        },
    });

    const createMutation = useMutation({
        mutationFn: createProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            setIsCreating(false);
            setCreateForm({ name: '', sku: '', price_cents: 0, stock_qty: 0 });
        },
    });

    const handleEditClick = (product: Product) => {
        setEditingId(product.id);
        setEditForm({ price: product.price_cents, stock: product.stock_qty });
    };

    const handleSaveClick = (id: number) => {
        updateMutation.mutate({
            id,
            data: {
                price_cents: editForm.price,
                stock_qty: editForm.stock,
            },
        });
    };

    const handleCreateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate(createForm);
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Products</h1>
                    <p className="text-slate-500 mt-1">Manage your inventory and pricing.</p>
                </div>
                <button
                    onClick={() => setIsCreating(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    <Plus className="h-4 w-4" />
                    New Product
                </button>
            </div>

            {/* Search Bar */}
            <div className="relative group max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                </div>
                <input
                    type="text"
                    className="block w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                    placeholder="Search by name or SKU..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Create Form */}
            {isCreating && (
                <div className="bg-white p-6 rounded-xl border border-indigo-100 shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-slate-900">Add New Product</h3>
                        <button onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-slate-600">
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <form onSubmit={handleCreateSubmit} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 items-end">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                            <input required type="text" className="block w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                value={createForm.name} onChange={e => setCreateForm({ ...createForm, name: e.target.value })} placeholder="e.g. Wireless Mouse" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">SKU</label>
                            <input required type="text" className="block w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                value={createForm.sku} onChange={e => setCreateForm({ ...createForm, sku: e.target.value })} placeholder="e.g. MOU-001" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Price (Cents)</label>
                            <input required type="number" className="block w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                value={createForm.price_cents} onChange={e => setCreateForm({ ...createForm, price_cents: Number(e.target.value) })} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Stock</label>
                            <input required type="number" className="block w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                value={createForm.stock_qty} onChange={e => setCreateForm({ ...createForm, stock_qty: Number(e.target.value) })} />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-3 mt-4">
                            <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors">
                                Cancel
                            </button>
                            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                                Create Product
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="bg-white rounded-xl h-48 animate-pulse border border-slate-200" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {products?.map((product) => (
                        <div key={product.id} className="group bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-300 flex flex-col overflow-hidden relative">
                            <div className="p-5 flex-1 flex flex-col">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                                        <Package className="h-6 w-6" />
                                    </div>
                                    <span className={clsx(
                                        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                                        product.stock_qty > 10 ? "bg-emerald-100 text-emerald-800" :
                                            product.stock_qty > 0 ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"
                                    )}>
                                        {product.stock_qty > 0 ? 'In Stock' : 'Out of Stock'}
                                    </span>
                                </div>

                                <h3 className="text-lg font-semibold text-slate-900 mb-1">{product.name}</h3>
                                <p className="text-xs text-slate-500 font-mono mb-4">{product.sku}</p>

                                <div className="mt-auto space-y-3">
                                    {editingId === product.id ? (
                                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-3 animate-in fade-in duration-200">
                                            <div>
                                                <label className="text-xs font-semibold text-slate-500 uppercase">Price</label>
                                                <input
                                                    type="number"
                                                    className="block w-full mt-1 px-2 py-1 text-sm border-slate-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                                                    value={editForm.price}
                                                    onChange={(e) => setEditForm({ ...editForm, price: Number(e.target.value) })}
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs font-semibold text-slate-500 uppercase">Stock</label>
                                                <input
                                                    type="number"
                                                    className="block w-full mt-1 px-2 py-1 text-sm border-slate-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                                                    value={editForm.stock}
                                                    onChange={(e) => setEditForm({ ...editForm, stock: Number(e.target.value) })}
                                                />
                                            </div>
                                            <div className="flex gap-2 pt-1">
                                                <button onClick={() => handleSaveClick(product.id)} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs py-1.5 rounded flex justify-center items-center">
                                                    <Save className="h-3 w-3 mr-1" /> Save
                                                </button>
                                                <button onClick={() => setEditingId(null)} className="flex-1 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs py-1.5 rounded flex justify-center items-center">
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                            <div>
                                                <div className="flex items-center text-slate-900 font-bold text-lg">
                                                    <span className="text-slate-400 text-sm font-normal mr-1">$</span>
                                                    {(product.price_cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                </div>
                                                <div className="flex items-center text-xs text-slate-500 mt-0.5">
                                                    <Box className="h-3 w-3 mr-1" />
                                                    {product.stock_qty} units
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleEditClick(product)}
                                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                            >
                                                <Edit2 className="h-5 w-5" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
