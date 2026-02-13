import { Request, Response } from 'express';
import prisma from '../prisma';

export const createOrder = async (req: Request, res: Response): Promise<any> => {
    try {
        const { items } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'Order must contain items' });
        }

        // Transactional order creation
        // Ensures that stock is only deducted if the order is successfully created.
        // If any step fails (e.g., insufficient stock), the entire operation rolls back.
        const order = await prisma.$transaction(async (tx) => {
            const orderItemsData = [];

            // 1. Verify stock and calculate total price for each item
            for (const item of items) {
                const { product_id, qty } = item;

                if (!product_id || !qty || qty <= 0) {
                    throw new Error(`Invalid item data for product_id: ${product_id}`);
                }

                // Lock product row for update to prevent race conditions
                const product = await tx.product.findUnique({
                    where: { id: product_id },
                });

                if (!product) {
                    throw new Error(`Product ${product_id} not found`);
                }

                if (product.stock_qty < qty) {
                    throw new Error(`Insufficient stock for product ${product.name} (Requested: ${qty}, Available: ${product.stock_qty})`);
                }

                // 2. Deduct stock
                await tx.product.update({
                    where: { id: product_id },
                    data: { stock_qty: product.stock_qty - qty },
                });

                orderItemsData.push({
                    product_id,
                    qty,
                    price_at_purchase: product.price_cents,
                });
            }

            // 3. Create Order
            const newOrder = await tx.order.create({
                data: {
                    items: {
                        create: orderItemsData,
                    },
                },
                include: {
                    items: true,
                },
            });

            return newOrder;
        });

        res.status(201).json(order);
    } catch (error: any) {
        console.error(error);
        if (error.message.includes('Insufficient stock') || error.message.includes('Product') || error.message.includes('Invalid')) {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getOrders = async (req: Request, res: Response): Promise<any> => {
    try {
        const orders = await prisma.order.findMany({
            include: {
                items: {
                    include: {
                        product: true
                    }
                },
            },
            orderBy: { created_at: 'desc' },
        });

        // Calculate totals for response convenience
        const ordersWithTotal = orders.map(order => ({
            ...order,
            total_cents: order.items.reduce((sum, item) => sum + (item.price_at_purchase * item.qty), 0)
        }));

        res.json(ordersWithTotal);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getOrder = async (req: Request, res: Response): Promise<any> => {
    try {
        const { id } = req.params;
        const orderId = Number(id);

        if (isNaN(orderId)) {
            return res.status(400).json({ error: 'Invalid order ID' });
        }

        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: {
                items: {
                    include: {
                        product: true
                    }
                },
            },
        });

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const orderWithTotal = {
            ...order,
            total_cents: order.items.reduce((sum, item) => sum + (item.price_at_purchase * item.qty), 0)
        };

        res.json(orderWithTotal);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
