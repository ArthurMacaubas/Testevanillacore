const bcrypt = require('bcryptjs');
const db = require('../config/database');

/**
 * GET /api/clientes  — admin/employee
 */
exports.getAll = async (req, res) => {
    try {
        let sql = 'SELECT id, name, email, phone, role, active, created_at FROM users WHERE 1=1';
        const params = [];

        if (req.query.role) { sql += ' AND role = ?'; params.push(req.query.role); }
        if (req.query.busca) {
            sql += ' AND (name LIKE ? OR email LIKE ?)';
            params.push(`%${req.query.busca}%`, `%${req.query.busca}%`);
        }

        sql += ' ORDER BY created_at DESC';
        const [rows] = await db.query(sql, params);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * GET /api/clientes/:id
 */
exports.getOne = async (req, res) => {
    try {
        const targetId = req.params.id === 'me' ? req.user.id : req.params.id;

        if (req.user.role === 'CLIENT' && targetId !== req.user.id) {
            return res.status(403).json({ error: 'Acesso negado' });
        }

        const [rows] = await db.query(
            'SELECT id, name, email, phone, role, profile_image, active, created_at FROM users WHERE id = ?',
            [targetId]
        );
        if (!rows.length) return res.status(404).json({ error: 'Usuário não encontrado' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * PUT /api/clientes/:id  — atualizar perfil
 */
exports.update = async (req, res) => {
    const targetId = req.params.id === 'me' ? req.user.id : req.params.id;

    if (req.user.role === 'CLIENT' && targetId !== req.user.id) {
        return res.status(403).json({ error: 'Acesso negado' });
    }

    const { name, phone, profile_image, password } = req.body;
    const fields = [], params = [];

    if (name) { fields.push('name = ?'); params.push(name); }
    if (phone) { fields.push('phone = ?'); params.push(phone); }
    if (profile_image) { fields.push('profile_image = ?'); params.push(profile_image); }
    if (password) {
        const hash = await bcrypt.hash(password, 10);
        fields.push('password_hash = ?');
        params.push(hash);
    }

    if (!fields.length) return res.status(400).json({ error: 'Nenhum campo para atualizar' });

    try {
        params.push(targetId);
        await db.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);
        const [rows] = await db.query('SELECT id, name, email, phone, role, profile_image FROM users WHERE id = ?', [targetId]);
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * DELETE /api/clientes/:id  — admin only (soft delete)
 */
exports.remove = async (req, res) => {
    try {
        await db.query('UPDATE users SET active = false WHERE id = ?', [req.params.id]);
        res.json({ message: 'Usuário desativado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
