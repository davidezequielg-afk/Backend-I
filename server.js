// Creaamos un servidor con Express y definimos las rutas para productos y carrito de compras

// Importamos las dependencias necesarias para crear el servidor
import express from 'express';
import mongoose from 'mongoose';
import dotenv from "dotenv";
import {engine} from "express-handlebars";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from 'http';
import { Server } from 'socket.io';

// Creamos la instancia app de express y le definimos el puerto para ejecutar el servidor
const app = express();
const PORT = 8080;


const httpServer = createServer(app);
const io = new Server(httpServer);
app.set("io", io);

io.on("connection", (socket) => {
  console.log("Cliente conectado:", socket.id);
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);

app.get('/', (req, res) => {
  res.send('Servidor se ha puesto en linea correctamente');
});


// Importamos los archivos para configurar el handlebars
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.engine("handlebars", engine({}));
app.set("view engine", "handlebars");
app.set ("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));



// Configuramos dotenv para cargar las variables de entorno del archivo .env
dotenv.config();

// Verificamos que la variable de entorno MONGODB_URI esté definida
if (!process.env.MONGODB_URI) {
  console.error("❌ No se encontró la variable MONGODB_URI");
  process.exit(1);
}
// Ocultamos la contraseña de la URI de MongoDB en la consola
const uriOculta = process.env.MONGODB_URI.replace(/:(.*?)@/, ":********@");
console.log(uriOculta);

// Conectamos a la base de datos MongoDB usando Mongoose
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("✅ MongoDB Atlas conectado"))
    .catch(err => console.error(err));
    
// Importamos las rutas de productos y carrito de compras
import productsRouter from './routes/api/products.router.js';
import cartsRouter from './routes/api/carts.router.js';
        
app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);
    
//Importamos las vistas de handlebars
import productsViewRouter from './routes/views/products.view.router.js';
import cartsViewRouter from './routes/views/carts.view.router.js';
    
app.use('/products', productsViewRouter);
app.use('/carts', cartsViewRouter);

// Iniciamos el servidor en el puerto definido y mostramos un mensaje en la consola
httpServer.listen(PORT, () => {
    console.log(`Servidor está ejecutándose en http://localhost:${PORT}`);
  });
  