const pedidosService = require('../services/pedidos.service');

const getPedidos = (req, res) => {
    const pedidos = pedidosService.getAllPedidos();
    res.json(pedidos);
};

const getPedido = (req, res) => {
    const { id } = req.params;
    const pedido = pedidosService.getPedidoById(id);

    if (!pedido) {
        return res.status(404).json({ message: 'Pedido no encontrado' });
    }

    res.json(pedido);
};

const createPedido = (req, res) => {
    const { cliente, descripcion, urgencia } = req.body;

    if (!cliente || !descripcion) {
        return res.status(400).json({ message: 'Cliente y descripción son requeridos' });
    }

    const newPedido = pedidosService.createPedido({ cliente, descripcion, urgencia });
    res.status(201).json(newPedido);
};

const updatePedido = (req, res) => {
    const { id } = req.params;
    const { descripcion, urgencia } = req.body;

    const updatedPedido = pedidosService.updatePedido(id, { descripcion, urgencia });

    if (!updatedPedido) {
        return res.status(404).json({ message: 'Pedido no encontrado' });
    }

    res.json(updatedPedido);
};

const deletePedido = (req, res) => {
    const { id } = req.params;
    const deleted = pedidosService.deletePedido(id);

    if (!deleted) {
        return res.status(404).json({ message: 'Pedido no encontrado' });
    }

    res.status(204).send();
};

module.exports = {
    getPedidos,
    getPedido,
    createPedido,
    updatePedido,
    deletePedido
};
