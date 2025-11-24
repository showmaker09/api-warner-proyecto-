const express = require('express');
const app = express();
const pedidosRoutes = require('./src/routes/pedidos.routes');

const PORT = process.env.PORT || 3000;

// Middleware para parsear JSON
app.use(express.json());

// Rutas
// Servir archivos estáticos (Frontend)
app.use(express.static('public'));

// Rutas API
app.use('/api/pedidos', pedidosRoutes);

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
