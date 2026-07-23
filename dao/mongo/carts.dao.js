// Este archivo implementa DAO para usarse en vez de usar directamente el modelo en todas las rutas.
// Separando responsabilidades, y para poder reutizar la misma logica en diferentes partes de la aplicación.
import Product from "../../models/Product.model.js";
import Cart from "../../models/Carts.model.js";

class CartsDAO {
    //para crear un nuevo carrito de compras
    async createCart(products = []) {
    return Cart.create({ products });
}
    //para mirar un carrito de compras por su ID
    async getCart(id) {
        return Cart.findById(id).populate("products.product");
    }
    //para obtener un carrito de compras por su ID sin popular los productos
    async getCartRaw(id) {
        return Cart.findById(id);
    }
    //para agregar un producto a un carrito de compras
    async addProductToCart(cartId, productId) {
        const cart = await this.getCart(cartId);
        if (!cart) {
            return null;
        }
        const existingProduct = cart.products.find(
            item => item.product.toString() === productId
        );
        if (!existingProduct) {
            cart.products.push({
                product: productId,
                quantity: 1
            });
        } else {
            existingProduct.quantity++;
        }
        return cart.save();
    }
    //para eliminar un producto de un carrito de compras
    async removeProductFromCart(cartId, productId) {
        const cart = await this.getCartRaw(cartId);
        if (!cart) {
            return null;
        }
        cart.products = cart.products.filter(
            item => item.product.toString() !== productId);
        return cart.save();
    }
    //para actualizar la cantidad de un producto en un carrito de compras
    async updateProductQuantity(cartId, productId, quantity) {
        const cart = await this.getCartRaw(cartId);
        if (!cart) {
            return null;
        }
        const item = cart.products.find(
            item => item.product.toString() === productId);
        if (item) {
            item.quantity = quantity;
            return cart.save();
        }
        return this.getCart(cartId);
    }
    //para vaciar un carrito de compras
    async clearCart(cartId) {
        const cart = await this.getCartRaw(cartId);
        if (!cart) {
            throw new Error("Carrito no encontrado");
        }
        cart.products = [];
        return cart.save();
    }
}

export default CartsDAO;