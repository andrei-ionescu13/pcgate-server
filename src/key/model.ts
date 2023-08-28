import mongoose from 'mongoose';
const { Schema } = mongoose;

type Status = 'secret' | 'revealed' | 'reported';
type Availability = 'available' | 'unavailable';

export interface Key {
  product: any;
  createdAt: Date;
  value: string;
  availability: Availability;
  status: Status;
}

const KeySchema = new Schema<Key>({
  product: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
  },
  createdAt: {
    default: Date.now(),
    type: Date,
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
});

export const KeyModel = mongoose.model<Key>('Key', KeySchema);
