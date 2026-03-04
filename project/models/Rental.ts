import mongoose, { Schema, Document } from 'mongoose';

export interface IRental extends Document {
  userId: mongoose.Types.ObjectId;
  bookId: mongoose.Types.ObjectId;
  weeks: number;
  rentalCharge: number;
  depositAmount: number;
  totalPaid: number;
  status: 'active' | 'returned';
  refunded: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RentalSchema = new Schema<IRental>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    bookId: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
    weeks: { type: Number, required: true, min: 1 },
    rentalCharge: { type: Number, required: true },
    depositAmount: { type: Number, required: true },
    totalPaid: { type: Number, required: true },
    status: { 
      type: String, 
      enum: ['active', 'returned'], 
      default: 'active' 
    },
    refunded: { 
      type: Boolean, 
      default: false 
    },
  },
  { timestamps: true }
);

export default mongoose.models.Rental || mongoose.model<IRental>('Rental', RentalSchema);
