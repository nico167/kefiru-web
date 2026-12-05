const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        productName: { type: String, required: true },
        flavor: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
        unitPrice: { type: Number, required: true, min: 1 }
      }
    ],
    total: { type: Number, required: true, min: 1 },
    shippingAddress: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true }
    },
    paymentMethod: {
      type: String,
      enum: ['tarjeta', 'nequi', 'pse'],
      required: true
    },
    paymentStatus: { type: String, enum: ['aprobado'], default: 'aprobado' },
    status: { type: String, enum: ['confirmado'], default: 'confirmado' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
