import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
    items: [
      {
        book: { 
          type: mongoose.Schema.Types.ObjectId, 
          ref: 'Book', 
          required: true 
        },
        title: String, // snapshot, so history stays correct if the book changes
        author: String,
        format: String,
        quantity: Number,
        feePerBook: Number,
      },
    ],

    orderDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    totalFee: { type: Number, required: true },
    status: { type: String, enum: ['active', 'returned'], default: 'active' },
  },
  
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
