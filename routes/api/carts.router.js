import { Router } from "express";
import Cart from "../../models/Carts.model.js";
import Product from "../../models/Product.model.js";
import CartsDAO from "../../dao/mongo/carts.dao.js";
import ProductsDAO from "../../dao/mongo/products.dao.js";

const cartsDAO = new CartsDAO();
const productsDAO = new ProductsDAO();

const router = Router();

// Creamos una ruta para crear un nuevo carrito de compras
router.post("/", async (req, res) => {
    try {
        const cart = await cartsDAO.createCart(req.body.products);
        res.status(201).json({status: "success",payload: cart});
    } catch (error) {
        res.status(500).json({status: "error",message: error.message});
    }
});
// Creamos una ruta para obtener un carrito de compras por su ID
router.get("/:cid", async (req, res) => {
    try {
        const cart = await cartsDAO.getCart(req.params.cid);
        if (!cart) {
            return res.status(404).json({status: "error",message: "Carrito no encontrado"});
        }
        res.status(200).json({status: "success",payload: cart});
    } catch (error) {
        res.status(500).json({status: "error",message: error.message});
      }
});
// Creamos una ruta para agregar un producto a un carrito de compras
router.post("/:cid/products/:pid", async (req, res) => {
    try {
        const { cid, pid } = req.params;
        const cart = await cartsDAO.addProductToCart(cid,pid);
        if (!cart) {
            return res.status(404).json({status: "error",message: "Carrito no encontrado"});
        }
        if (!product) {
            return res.status(404).json({status: "error",message: "Producto no encontrado"});
        }
        const existingProduct = cart.products.find(
            item => item.product.toString() === pid
        );
        if (existingProduct) {
            existingProduct.quantity++;
        } else {
            cart.products.push({
                product: pid,
                quantity: 1
            });
        }
        await cart.save();
        res.status(200).json({status: "success",payload: cart});
    } catch (error) {res.status(500).json({
            status: "error",message: error.message});
    }
});
// Creamos una ruta para eliminar un producto de un carrito de compras
router.delete("/:cid/products/:pid", async (req, res) => {
    try {
        const { cid, pid } = req.params;
        const cart = await cartsDAO.removeProductFromCart(cid, pid);
        if (!cart) {
            return res.status(404).json({status: "error",message: "Carrito no encontrado"});
        }
        res.status(200).json({status: "success",payload: cart});
    } catch (error) {
        res.status(500).json({status: "error",message: error.message});
    }
});
// Creamos una ruta para agregar varios productos iguales a un carrito de compras
router.put("/:cid/products/:pid", async (req, res) => {
    try {
        const { cid, pid } = req.params;
        const { quantity } = req.body;
        const cart = await cartsDAO.updateProductQuantity(cid, pid, quantity);
        if (!cart) {
            return res.status(404).json({status: "error",message: "Carrito o producto no encontrado"});
        }
        res.status(200).json({status: "success",payload: cart});
    } catch (error) {
        res.status(500).json({status: "error",message: error.message});
    }
});
// Creamos una ruta para vaciar un carrito de compras
router.delete("/:cid", async (req, res) => {
    try {
        const { cid } = req.params;
        const cart = await cartsDAO.clearCart(cid);
        if (!cart) {
            return res.status(404).json({status: "error",message: "Carrito no encontrado"});
        }
        res.status(200).json({status: "success",payload: cart});
    } catch (error) {
        res.status(500).json({status: "error",message: error.message});
    }
});

export default router;