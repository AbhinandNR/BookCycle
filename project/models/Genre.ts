import { Schema, model, models } from 'mongoose';

const genreSchema = new Schema({
  name: { type: String, required: true },
  description: String,
  slug: { type: String, required: true, unique: true },
  icon: String,
  bgColor: String,
  textColor: String,
  bookCount: { type: Number, default: 0 },
}, { timestamps: true });

export default models.Genre || model('Genre', genreSchema);