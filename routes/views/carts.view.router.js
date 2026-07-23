import { Router } from "express";
import Cart from "../../models/Carts.model.js";

const router = Router();

// Vista del carrito de compras
router.get("/:cid", async (req, res) => {
  try {
    const cart = await Cart.findById(req.params.cid)
      .populate("products.product")
      .lean();

    if (!cart) {
      return res.status(404).send("Carrito no encontrado");
    }

    res.render("carts", { cart });
  } catch (error) {
    res.status(400).send("ID de carrito inválido");
  }
});

export default router;