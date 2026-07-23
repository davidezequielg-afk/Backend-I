import { Router } from "express";
import Product from "../../models/Product.model.js";
import Cart from "../../models/Carts.model.js";
import ProductsDAO from "../../dao/mongo/products.dao.js";

const router = Router();
const productsDAO = new ProductsDAO();

// Listado de productos paginado
router.get("/", async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.max(Number(req.query.limit) || 10, 1);
    const cartId = req.query.cartId || null;

    const totalProducts = await productsDAO.countProducts();
    const totalPages = Math.max(Math.ceil(totalProducts / limit), 1);

    const products = await productsDAO.getProducts({}, {
      skip: (page - 1) * limit,
      limit: limit
    });

    res.render("products", {
      products,
      page,
      totalPages,
      hasPrevPage: page > 1,
      hasNextPage: page < totalPages,
      prevPage: page - 1,
      nextPage: page + 1,
      limit,
      cartId
    });
  } catch (error) {
    res.status(500).send("Error al obtener los productos");
  }
});

// Detalles de productos
router.get("/:pid", async (req, res) => {
  try {
    const product = await productsDAO.getProductById(req.params.pid);

    if (!product) {
      return res.status(404).send("Producto no encontrado");
    }

    res.render("productDetail", {
      product,
      cartId: req.query.cartId || null
    });
  } catch (error) {
    res.status(400).send("ID de producto inválido");
  }
});

// Añadir un producto y mandarlo al carrito
router.post("/:pid/cart/:cid", async (req, res) => {
  try {
    const { pid, cid } = req.params;

    const cart = await Cart.findById(cid);
    const product = await productsDAO.getProductById(pid);

    if (!cart || !product) {
      return res.status(404).send("Carrito o producto no encontrado");
    }

    const item = cart.products.find(
      (item) => item.product.toString() === pid
    );

    if (item) {
      item.quantity += 1;
    } else {
      cart.products.push({ product: pid, quantity: 1 });
    }

    await cart.save();
    res.redirect(`/carts/${cid}`);
  } catch (error) {
    res.status(400).send("No se pudo agregar el producto al carrito");
  }
});

export default router;