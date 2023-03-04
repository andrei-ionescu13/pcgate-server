import mongoose from "mongoose";
const { Schema } = mongoose;

const KeySchema = new Schema({
  product: {
    type: Schema.Types.ObjectId,
    ref: 'Product'
  },
  createdAt: {
    default: Date.now(),
    type: Date
  },
  value: String,
  availability: {
    type: String,
    enum: ['available', 'unavailable'],
  },
  status: {
    type: String,
    enum: ['secret', 'revealed', 'reported'],
    default: 'secret',
  },
})

export const KeyModel = mongoose.model('Key', KeySchema);
