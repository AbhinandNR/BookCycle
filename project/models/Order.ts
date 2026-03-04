import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
  bookId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['buy', 'rent'],
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
  },
  subtotal: {
    type: Number,
    required: true,
  },
});

const OrderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
  },
  guestName: {
    type: String,
    required: false,
  },
  guestEmail: {
    type: String,
    required: false,
  },
  guestAddress: {
    type: String,
    required: false,
  },
  guestPhone: {
    type: String,
    required: false,
  },
  items: [OrderItemSchema],
  totalAmount: {
    type: Number,
    required: true,
  },
  paymentId: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['processing', 'pending', 'paid', 'shipped', 'delivered', 'cancelled'],
    default: 'paid',
  },
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
  },
}, {
  timestamps: true,
});

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);