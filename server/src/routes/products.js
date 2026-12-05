const express = require('express');
const Product = require('../models/Product');
const { requireAdmin, requireAuth } = require('../middleware/auth');

const router = express.Router();

function validateProduct(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return null;
  }
  const { name, flavor, description, price, stock, imageUrl = '' } = body;
  const parsedPrice = typeof price === 'number' ||
    (typeof price === 'string' && price.trim()) ? Number(price) : NaN;
  const parsedStock = typeof stock === 'number' ||
    (typeof stock === 'string' && stock.trim()) ? Number(stock) : NaN;
  if (
    typeof name !== 'string' || !name.trim() ||
    typeof flavor !== 'string' || !flavor.trim() ||
    typeof description !== 'string' || !description.trim() ||
    !Number.isFinite(parsedPrice) || parsedPrice < 1 ||
    !Number.isSafeInteger(parsedStock) || parsedStock < 0 ||
    typeof imageUrl !== 'string'
  ) {
    return null;
  }
  return {
    name: name.trim(),
    flavor: flavor.trim(),
    description: description.trim(),
    price: parsedPrice,
    stock: parsedStock,
    imageUrl: imageUrl.trim()
  };
}

router.get('/', async (req, res, next) => {
  try {
    return res.json(await Product.find().sort({ createdAt: 1 }));
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }
    return res.json(product);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }
    return next(error);
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const product = validateProduct(req.body);
    if (!product) {
      return res.status(400).json({ message: 'Los datos del producto no son válidos.' });
    }
    return res.status(201).json(await Product.create(product));
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const productData = validateProduct(req.body);
    if (!productData) {
      return res.status(400).json({ message: 'Los datos del producto no son válidos.' });
    }
    const product = await Product.findByIdAndUpdate(req.params.id, productData, {
      new: true,
      runValidators: true
    });
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }
    return res.json(product);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }
    return next(error);
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }
    return res.json({ message: 'Producto eliminado.', id: product.id });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }
    return next(error);
  }
});

module.exports = router;
