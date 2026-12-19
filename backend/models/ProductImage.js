import mongoose from 'mongoose';

// Product images live in MongoDB because Vercel has no writable disk.
// The file is served back from GET /api/images/:id.
const productImageSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', index: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true }
  },
  { timestamps: true }
);

export default mongoose.model('ProductImage', productImageSchema);
