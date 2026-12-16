import mongoose from 'mongoose';

export const CATEGORIES = ['Fiction', 'Non-Fiction', 'Academic', 'Comics'];
export const FORMATS = ['Hardcover', 'Paperback', 'E-Book'];

const bookSchema = new mongoose.Schema(
  {
    title: { 
      type: String, 
      required: true, 
      trim: true 
    },

    author: { 
      type: String, 
      required: true, 
      trim: true 
    },

    description: { 
      type: String, 
      required: true, 
      trim: true 
    },

    category: { 
      type: String, 
      enum: CATEGORIES, 
      required: true 
    },
   
    formats: {
      type: [{ type: String, enum: FORMATS }],
      validate: [(v) => v.length > 0, 'At least one format is required'],
    },

    availableCopies: { 
      type: Number, 
      required: true, 
      min: 0, 
      default: 0 
    },
    // GridFS file id of the cover image (stored in MongoDB, not an external URL)
    coverImage: { type: mongoose.Schema.Types.ObjectId },
  },
  
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

bookSchema.virtual('coverUrl').get(function () {
  return this.coverImage ? `/api/books/${this._id}/cover` : null;
});

bookSchema.index({ title: 1 });
bookSchema.index({ category: 1, availableCopies: 1 });

export default mongoose.model('Book', bookSchema);
