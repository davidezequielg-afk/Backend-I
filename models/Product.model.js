import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    title: { type: String, required: true },
    code: { type: Number, required: true, unique: true },
    price: { type: Number, required: true },
    status: Boolean,
    stock: Number,
    category: String,
    thumbnail: String
});

export default mongoose.model("Product", productSchema);