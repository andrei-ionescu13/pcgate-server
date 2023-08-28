//@ts-nocheck
import mongoose from 'mongoose';
const { Schema } = mongoose;

export interface LanguageSchemaI {
  name: string;
  code: string;
  nativeName: string;
}

const LanguageSchema = new Schema<LanguageSchemaI>({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  code: {
    type: String,
    required: true,
    unique: true,
  },
  nativeName: {
    type: String,
    required: true,
    unique: true,
  },
});

export const LanguageModel = mongoose.model<LanguageSchemaI>('Language', LanguageSchema);
