import mongoose from 'mongoose';

const bookSchema = mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    author: { type: String, required: true, trim: true, maxlength: 120 },
    publishYear: {
      type: Number, required: true,
      min: [0, 'publishYear cannot be negative'],
      max: [2100, 'publishYear is too far in the future'],
      validate: { validator: Number.isInteger, message: 'publishYear must be a whole year' },
    },
  },
  { timestamps: true }
);
export const Book = mongoose.model('Book', bookSchema);
