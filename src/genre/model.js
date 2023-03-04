import mongoose from "mongoose";
const { Schema } = mongoose;

const GenreSchema = new Schema({
  name: {
    type: String,
    required: true
  }
});

export const GenreModel = mongoose.model('Genre', GenreSchema);
