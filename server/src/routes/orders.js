const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { user: req.user.id };
    return res.json(await Order.find(query).sort({ createdAt: -1 }));
  } catch (error) {
    return next(error);
  }
});

router.post('/', async (req, res, next) => {
  const reserved = [];
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ message: 'Los datos de la orden no son válidos.' });
    }
    const { items, shippingAddress, paymentMethod } = req.body;
    if (
      !Array.isArray(items) || items.length === 0 ||
      !shippingAddress ||
      !['name', 'phone', 'address', 'city'].every(
        (field) => typeof shippingAddress[field] === 'string' && shippingAddress[field].trim()
      ) ||
      !['tarjeta', 'nequi', 'pse'].includes(paymentMethod)
    ) {
      return res.status(400).json({ message: 'Los datos de la orden no son válidos.' });
    }

    const quantities = new Map();
    for (const item of items) {
      if (!item || !mongoose.isValidObjectId(item.productId) ||
          !Number.isSafeInteger(item.quantity) || item.quantity < 1) {
        return res.status(400).json({ message: 'Los productos o cantidades no son válidos.' });
      }
      quantities.set(
        item.productId,
        (quantities.get(item.productId) || 0) + item.quantity
      );
    }

    const orderItems = [];
    for (const [productId, quantity] of quantities) {
      const product = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );
      if (!product) {
        for (const reservation of reserved) {
          await Product.updateOne(
            { _id: reservation.productId },
            { $inc: { stock: reservation.quantity } }
          );
        }
        return res.status(409).json({
          message: 'Uno o más productos no existen o no tienen suficiente inventario.'
        });
      }
      reserved.push({ productId, quantity });
      orderItems.push({
        product: product.id,
        productName: product.name,
        flavor: product.flavor,
        quantity,
        unitPrice: product.price
      });
    }

    const total = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      total,
      shippingAddress,
      paymentMethod,
      paymentStatus: 'aprobado',
      status: 'confirmado'
    });
    return res.status(201).json(order);
  } catch (error) {
    for (const reservation of reserved) {
      await Product.updateOne(
        { _id: reservation.productId },
        { $inc: { stock: reservation.quantity } }
      );
    }
    return next(error);
  }
});

module.exports = router;
