import { Router } from "express";
import Cart from "../../models/Carts.model.js";
import Product from "../../models/Product.model.js";
import Counter from "../../models/Counter.model.js";
import ProductsDAO from "../../dao/mongo/products.dao.js";

const router = Router();
const productsDAO = new ProductsDAO();

//Generacion de codigo para nuevos productos
router.post("/", async (req, res) => {
  try {
    const counter = await Counter.findOneAndUpdate(
      { _id: "productCode" },
      { $inc: { value: 1 } },
      { new: true, upsert: true }
    );

    const { code, ...productData } = req.body;

    const product = await productsDAO.createProduct({
      ...productData,
      code: counter.value
    });

    await notifyProducts(req);

    res.status(201).json({
      status: "success",
      payload: product
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message
    });
  }
});

// Creacion de nuevos productos
router.post("/", async (req, res) => {
  try {
    const product = await productsDAO.createProduct(req.body);

    await notifyProducts(req);

    res.status(201).json({
      status: "success",
      payload: product
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message
    });
  }
});

// Paginacion de productos, filtros y ordenamiento
router.get("/", async (req, res) => {
    try {
        let {
            limit = 10,
            page = 1,
            query,
            sort
        } = req.query;
        limit = Number(limit);
        page = Number(page);
        let filter = {};
// Filtro por categoría o disponibilidad
        if (query) {
            if (query === "true" || query === "false") {
                filter.status = query === "true";
            } else {
                filter.category = query;
            }
        }
// Ordenar por precio ascendente o descendente
        let sortOption = {};

        if (sort === "asc") {
            sortOption.price = 1;
        }
        if (sort === "desc") {
            sortOption.price = -1;
        }

        const totalProducts = await productsDAO.countProducts(filter);

        const result = await productsDAO.getProducts(filter, {
            sort: sortOption,
            skip: (page - 1) * limit,
            limit: limit
        })

        const totalPages = Math.ceil(totalProducts / limit);
        res.json({
            status: "success",
            payload: result,
            totalPages,
            prevPage: page > 1 ? page - 1 : null,
            nextPage: page < totalPages ? page + 1 : null,
            page,
            hasPrevPage: page > 1,
            hasNextPage: page < totalPages,
            prevLink: page > 1
                ? `/api/products?page=${page - 1}&limit=${limit}`
                : null,
            nextLink: page < totalPages
                ? `/api/products?page=${page + 1}&limit=${limit}`
                : null
        });
    } catch (error) {
        res.status(500).json({status:"error",message:error.message});
    }
});

// Creamos una ruta para obtener un producto por su ID
router.get("/:pid", async (req,res)=>{
    const product = await productsDAO.getProductById(req.params.pid);
    if(!product){
        return res.status(404).json({status:"error",message:"Producto no encontrado"});
    }
    res.status(200).json({status:"success",payload:product});
});

// Creamos una ruta para no modificar el ID del producto al actualizarlo
router.put("/:pid", async(req,res)=>{
    const {id,...data}=req.body;
    const product = await productsDAO.updateProduct(req.params.pid, data);
    if(!product){
        return res.status(404).json({status:"error",message:"Producto no encontrado"});
    }
    res.status(200).json({status:"success",payload:product});
    await notifyProducts(req);
});

// Creamos una ruta para eliminar productos por su ID
router.delete("/:pid", async (req, res) => {
    try {
        const product = await productsDAO.deleteProduct(req.params.pid);
        if (!product) {
            return res.status(404).json({status: "error",message: "Producto no encontrado"});
        }
        res.status(200).json({status: "success",message: "Producto eliminado correctamente",payload: product});
    } catch (error) {
        res.status(500).json({status: "error",message: error.message});
    }
    await notifyProducts(req);
});

// Agregar producto al carrito
router.post("/:cid/products/:pid", async (req, res) => {
    try {
        const { cid, pid } = req.params;
        // Buscamos el carrito
        const cart = await Cart.findById(cid);

        if (!cart) {
            return res.status(404).json({status: "error",message: "Carrito no encontrado"});
        }
        // Buscamos el producto
        const product = await productsDAO.getProductById(pid);

        if (!product) {
            return res.status(404).json({status: "error",message: "Producto no encontrado"});
        }
        // Verificamos si el producto ya está en el carrito
        const productExists = cart.products.find(
            item => item.product.toString() === pid
        );
        if (productExists) {
            // Si existe vamos a aumentar la cantidad
            productExists.quantity++;
        } else {
            // Si no existe se agrega
            cart.products.push({
                product: pid,
                quantity: 1});
        }
        await cart.save();

        res.status(200).json({status: "success",message: "Producto agregado al carrito",payload: cart});
    } catch (error) {
        res.status(500).json({status: "error",message: error.message});
      }
});
async function notifyProducts(req) {
  const products = await Product.find().lean();
  req.app.get("io").emit("productsUpdated", products);
}

export default router;