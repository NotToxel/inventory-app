import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ShoppingCart, Package, List, PlusCircle } from 'lucide-react';
import clsx from 'clsx';

export const Layout: React.FC = () => {
    const location = useLocation();

    const navItems = [
        { name: 'Products', path: '/', icon: Package },
        { name: 'Orders', path: '/orders', icon: List },
        { name: 'New Order', path: '/orders/new', icon: PlusCircle },
    ];

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Top Navigation */}
            <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-200 supports-[backdrop-filter]:bg-white/60">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center gap-8">
                            {/* Logo */}
                            <Link to="/" className="flex items-center gap-2 group">
                                <div className="p-2 bg-indigo-600 rounded-lg text-white group-hover:bg-indigo-700 transition-colors">
                                    <Package className="h-5 w-5" />
                                </div>
                                <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                                    InventoryApp
                                </span>
                            </Link>

                            {/* Desktop Nav */}
                            <div className="hidden sm:flex sm:space-x-1">
                                {navItems.map((item) => {
                                    const isActive = location.pathname === item.path;
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.path}
                                            to={item.path}
                                            className={clsx(
                                                'inline-flex items-center px-4 py-2 text-sm font-medium rounded-md transition-all duration-200',
                                                isActive
                                                    ? 'bg-indigo-50 text-indigo-700'
                                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                            )}
                                        >
                                            <Icon className={clsx("h-4 w-4 mr-2", isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-500")} />
                                            {item.name}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Mobile Cart / User Actions placeholder */}
                        <div className="flex items-center">
                            <button className="p-2 text-slate-400 hover:text-slate-500">
                                <span className="sr-only">View notifications</span>
                                {/* Add notification icon here if needed */}
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};
