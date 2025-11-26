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
    const { cliente, tamano, ingrediente, bebida, urgencia, razonUrgencia, repartidor } = req.body;

    if (!cliente) {
        return res.status(400).json({ message: 'El nombre del cliente es requerido' });
    }

    try {
        const newPedido = pedidosService.createPedido({ cliente, tamano, ingrediente, bebida, urgencia, razonUrgencia, repartidor });
        res.status(201).json(newPedido);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const updatePedido = (req, res) => {
    const { id } = req.params;
    const { tamano, ingrediente, bebida, urgencia, razonUrgencia, repartidor } = req.body;

    try {
        const updatedPedido = pedidosService.updatePedido(id, { tamano, ingrediente, bebida, urgencia, razonUrgencia, repartidor });

        if (!updatedPedido) {
            return res.status(404).json({ message: 'Pedido no encontrado' });
        }

        res.json(updatedPedido);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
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
