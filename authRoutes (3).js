const db = require('../config/database');

/**
 * GET /api/pedidos  — admin/employee vê todos, cliente vê só os seus
 */
exports.getAll = async (req, res) => {
    try {
        let sql = `
            SELECT o.*, u.name AS user_name, u.email AS user_email
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.id
        `;
        const params = [];

        if (req.user.role === 'CLIENT') {
            sql += ' WHERE o.user_id = ?';
            params.push(req.user.id);
        } else if (req.query.status) {
            sql += ' WHERE o.status = ?';
            params.push(req.query.status);
        }

        sql += ' ORDER BY o.created_at DESC';

        const [orders] = await db.query(sql, params);
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * GET /api/pedidos/:id
 */
exports.getOne = async (req, res) => {
    try {
        const [orders] = await db.query(
            `SELECT o.*, u.name AS user_name FROM orders o
             LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ?`,
            [req.params.id]
        );
        if (!orders.length) return res.status(404).json({ error: 'Pedido não encontrado' });

        const order = orders[0];

        // Buscar itens do pedido
        const [items] = await db.query(
            `SELECT oi.*, p.name AS product_name, p.image_url
             FROM order_items oi
             LEFT JOIN products p ON oi.product_id = p.id
             WHERE oi.order_id = ?`,
            [order.id]
        );
        order.items = items;

        // Verificar autorização
        if (req.user.role === 'CLIENT' && order.user_id !== req.user.id) {
            return res.status(403).json({ error: 'Acesso negado' });
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * POST /api/pedidos
 */
exports.create = async (req, res) => {
    const { itens, payment_method, notes, address_id } = req.body;

    if (!itens || !Array.isArray(itens) || itens.length === 0) {
        return res.status(400).json({ error: 'Itens do pedido são obrigatórios' });
    }

    try {
        // Calcular total com base nos preços reais do banco
        const productIds = itens.map(i => i.product_id);
        const [products] = await db.query(
            `SELECT id, price, promotional_price FROM products WHERE id IN (${productIds.map(() => '?').join(',')})`,
            productIds
        );

        const productMap = {};
        for (const p of products) {
            productMap[p.id] = p;
        }

        let total = 0;
        const itemsWithPrice = itens.map(item => {
            const product = productMap[item.product_id];
            if (!product) throw new Error(`Produto ${item.product_id} não encontrado`);
            const unit_price = product.promotional_price || product.price;
            total += unit_price * item.quantity;
            return { ...item, unit_price };
        });

        // Criar pedido
        const orderId = require('crypto').randomUUID();
        await db.query(
            `INSERT INTO orders (id, user_id, total, payment_method, notes, address_id)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [orderId, req.user.id, total, payment_method || 'CASH', notes || null, address_id || null]
        );

        // Inserir itens
        for (const item of itemsWithPrice) {
            await db.query(
                `INSERT INTO order_items (id, order_id, product_id, quantity, unit_price, notes)
                 VALUES (UUID(), ?, ?, ?, ?, ?)`,
                [orderId, item.product_id, item.quantity, item.unit_price, item.notes || null]
            );
        }

        const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [orderId]);
        const order = orders[0];
        const [orderItems] = await db.query(
            'SELECT oi.*, p.name AS product_name FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
            [orderId]
        );
        order.items = orderItems;

        res.status(201).json(order);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * PATCH /api/pedidos/:id/status  — admin/employee
 */
exports.updateStatus = async (req, res) => {
    const { status } = req.body;
    const validStatuses = ['PENDING', 'PREPARING', 'READY', 'ON_THE_WAY', 'DELIVERED', 'CANCELED'];

    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ error: `Status inválido. Valores válidos: ${validStatuses.join(', ')}` });
    }

    try {
        await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
        const [rows] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
        if (!rows.length) return res.status(404).json({ error: 'Pedido não encontrado' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * PATCH /api/pedidos/:id/cancelar  — cliente ou admin
 */
exports.cancel = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
        if (!rows.length) return res.status(404).json({ error: 'Pedido não encontrado' });

        const order = rows[0];

        if (req.user.role === 'CLIENT' && order.user_id !== req.user.id) {
            return res.status(403).json({ error: 'Acesso negado' });
        }

        if (['DELIVERED', 'CANCELED'].includes(order.status)) {
            return res.status(400).json({ error: 'Pedido não pode ser cancelado' });
        }

        await db.query("UPDATE orders SET status = 'CANCELED' WHERE id = ?", [req.params.id]);
        res.json({ message: 'Pedido cancelado', id: req.params.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
