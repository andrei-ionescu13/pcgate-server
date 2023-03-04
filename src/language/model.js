import mongoose from "mongoose";
const { Schema } = mongoose;

const LanguageSchema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  code: {
    type: String,
    required: true,
    unique: true
  },
  nativeName: {
    type: String,
    required: true,
    unique: true
  }
});

export const LanguageModel = mongoose.model('Language', LanguageSchema);
