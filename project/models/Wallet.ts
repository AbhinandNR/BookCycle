import mongoose from 'mongoose';

const WalletTransactionSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  type: { type: String, enum: ['credit', 'debit'], required: true },
  status: { type: String, default: 'completed' },
  date: { type: Date, default: Date.now },
});

const WalletSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  balance: { type: Number, default: 0 },
  transactions: [WalletTransactionSchema],
});

export default mongoose.models.Wallet || mongoose.model('Wallet', WalletSchema);
