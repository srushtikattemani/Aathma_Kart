const mongoose = require('mongoose');
const slugify = require('slugify');

const productSchema = new mongoose.Schema({
  name: String,
  description: String,
  information: String,
  price: Number,
  stock: Number,
  images: [String],
  category: String,
  slug: { type: String, unique: true },
  featured: Boolean
});

// Auto-generate slug before saving
productSchema.pre('save', function (next) {
  if (!this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
