const database = require('../models/database');

// Helper to generate IDs
let currentId = 1;

const getAllPedidos = () => {
    return database.pedidos;
};

const getPedidoById = (id) => {
    const pedido = database.pedidos.find(p => p.id === parseInt(id));
    return pedido || null;
};

const createPedido = (data) => {
    // Validate driver limit
    if (data.repartidor && data.repartidor !== 'No asignado') {
        const driverOrders = database.pedidos.filter(p => p.repartidor === data.repartidor).length;
        if (driverOrders >= 3) {
            throw new Error(`El repartidor ${data.repartidor} ya tiene el máximo de 3 pedidos.`);
        }
    }

    const newPedido = {
        id: currentId++,
        cliente: data.cliente,
        tamano: data.tamano || 'Grande',
        ingrediente: data.ingrediente || 'Mozzarella',
        bebida: data.bebida || 'Ninguna',
        urgencia: data.urgencia || 'Media',
        razonUrgencia: data.razonUrgencia || null,
        repartidor: data.repartidor || 'No asignado'
    };
    database.pedidos.push(newPedido);
    return newPedido;
};

const updatePedido = (id, data) => {
    const pedido = getPedidoById(id);
    if (!pedido) return null;

    // Validate driver limit if changing driver
    if (data.repartidor && data.repartidor !== 'No asignado' && data.repartidor !== pedido.repartidor) {
        const driverOrders = database.pedidos.filter(p => p.repartidor === data.repartidor).length;
        if (driverOrders >= 3) {
            throw new Error(`El repartidor ${data.repartidor} ya tiene el máximo de 3 pedidos.`);
        }
    }

    if (data.tamano !== undefined) pedido.tamano = data.tamano;
    if (data.ingrediente !== undefined) pedido.ingrediente = data.ingrediente;
    if (data.bebida !== undefined) pedido.bebida = data.bebida;
    if (data.urgencia !== undefined) pedido.urgencia = data.urgencia;
    if (data.razonUrgencia !== undefined) pedido.razonUrgencia = data.razonUrgencia;
    if (data.repartidor !== undefined) pedido.repartidor = data.repartidor;

    return pedido;
};

const deletePedido = (id) => {
    const index = database.pedidos.findIndex(p => p.id === parseInt(id));
    if (index === -1) return false;

    database.pedidos.splice(index, 1);
    return true;
};

module.exports = {
    getAllPedidos,
    getPedidoById,
    createPedido,
    updatePedido,
    deletePedido
};
