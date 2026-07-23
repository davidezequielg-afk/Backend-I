// Este archivo implementa DAO para usarse en vez de usar directamente el modelo en todas las rutas.
// Separando responsabilidades, y para poder reutizar la misma logica en diferentes partes de la aplicación.
import Product from "../../models/Product.model.js";

class ProductsDAO {
  async getProducts(filter = {}, options = {}) {
    return Product.find(filter)
      .sort(options.sort || {})
      .skip(options.skip || 0)
      .limit(options.limit || 10)
      .lean();
  }
  async countProducts(filter = {}) {
    return Product.countDocuments(filter);
  }
  async getProductById(id) {
    return Product.findById(id)
      .lean();
  }
  async createProduct(productData) {
    return Product.create(productData);
  }
  async updateProduct(id, productData) {
    return Product.findByIdAndUpdate(id, productData, { new: true });
  }
  async deleteProduct(id) {
    return Product.findByIdAndDelete(id);
  }
}

export default ProductsDAO;