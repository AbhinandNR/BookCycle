import mongoose, { Schema, Document } from 'mongoose';

export interface IBook extends Document {
  name: string;
  title?: string;
  author?: string;
  description?: string;
  category: 'sell' | 'rent';
  genre: string;
  condition: 'New' | 'Like New' | 'Good' | 'Fair';
  price: number;
  photo: string;
  ownerId: mongoose.Types.ObjectId;
  isAvailable: boolean;
  rating: number;
  reviews: number;
}

const BookSchema = new Schema<IBook>({
  name: { type: String, required: true },
  title: { 
    type: String, 
    required: function(this: IBook) { return this.category === 'rent'; }
  },
  author: { type: String, default: 'Unknown' },
  description: { type: String, default: 'No description provided' },
  category: { type: String, enum: ['sell', 'rent'], default: 'sell', required: true },
  genre: { type: String, required: true },
  condition: { type: String, enum: ['New', 'Like New', 'Good', 'Fair'], required: true },
  price: { type: Number, required: true },
  photo: { type: String, required: true },
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  isAvailable: { type: Boolean, default: true },
  rating: { type: Number, default: 0 },
  reviews: { type: Number, default: 0 },
}, {
  timestamps: true,
});

export default mongoose.models.Book || mongoose.model<IBook>('Book', BookSchema);