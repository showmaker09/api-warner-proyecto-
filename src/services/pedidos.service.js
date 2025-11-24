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
    const newPedido = {
        id: currentId++,
        cliente: data.cliente,
        descripcion: data.descripcion,
        urgencia: data.urgencia || 'Media'
    };
    database.pedidos.push(newPedido);
    return newPedido;
};

const updatePedido = (id, data) => {
    const pedido = getPedidoById(id);
    if (!pedido) return null;

    if (data.descripcion !== undefined) pedido.descripcion = data.descripcion;
    if (data.urgencia !== undefined) pedido.urgencia = data.urgencia;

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
