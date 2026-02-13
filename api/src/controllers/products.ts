import { Request, Response } from 'express';
import prisma from '../prisma';

export const getProducts = async (req: Request, res: Response): Promise<any> => {
  try {
    const { search, sort } = req.query;

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: String(search), mode: 'insensitive' } },
        { sku: { contains: String(search), mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    if (sort === 'price_asc') orderBy.price_cents = 'asc';
    if (sort === 'price_desc') orderBy.price_cents = 'desc';
    if (sort === 'name_asc') orderBy.name = 'asc';
    if (sort === 'name_desc') orderBy.name = 'desc';
    if (!sort) orderBy.created_at = 'desc';

    const products = await prisma.product.findMany({
      where,
      orderBy,
    });

    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createProduct = async (req: Request, res: Response): Promise<any> => {
  try {
    const { name, sku, price_cents, stock_qty } = req.body;

    if (!name || !sku || price_cents === undefined || stock_qty === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const existingProduct = await prisma.product.findUnique({ where: { sku } });
    if (existingProduct) {
      return res.status(400).json({ error: 'Product with this SKU already exists' });
    }

    const product = await prisma.product.create({
      data: {
        name,
        sku,
        price_cents: Number(price_cents),
        stock_qty: Number(stock_qty),
      },
    });

    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateProduct = async (req: Request, res: Response): Promise<any> => {
  try {
    const { id } = req.params;
    const { price_cents, stock_qty } = req.body;

    const productId = Number(id);
    if (isNaN(productId)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const data: any = {};
    if (price_cents !== undefined) data.price_cents = Number(price_cents);
    if (stock_qty !== undefined) data.stock_qty = Number(stock_qty);

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const product = await prisma.product.update({
      where: { id: productId },
      data,
    });

    res.json(product);
  } catch (error) {
    console.error(error);
    if ((error as any).code === 'P2025') {
        return res.status(404).json({ error: 'Product not found' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};
