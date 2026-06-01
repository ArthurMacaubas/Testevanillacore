const db = require('../config/database');

exports.getAll = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM categories WHERE active = true ORDER BY name');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getOne = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);
        if (!rows.length) return res.status(404).json({ error: 'Categoria não encontrada' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.create = async (req, res) => {
    const { name, slug, image_url, description } = req.body;
    if (!name) return res.status(400).json({ error: 'Nome é obrigatório' });
    try {
        await db.query(
            'INSERT INTO categories (id, name, slug, image_url, description) VALUES (UUID(), ?, ?, ?, ?)',
            [name, slug || null, image_url || null, description || null]
        );
        const [rows] = await db.query('SELECT * FROM categories WHERE name = ? ORDER BY created_at DESC LIMIT 1', [name]);
        res.status(201).json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.update = async (req, res) => {
    const { name, slug, image_url, description, active } = req.body;
    try {
        await db.query(
            'UPDATE categories SET name = COALESCE(?, name), slug = COALESCE(?, slug), image_url = COALESCE(?, image_url), description = COALESCE(?, description), active = COALESCE(?, active) WHERE id = ?',
            [name || null, slug || null, image_url || null, description || null, active !== undefined ? active : null, req.params.id]
        );
        const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);
        if (!rows.length) return res.status(404).json({ error: 'Categoria não encontrada' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.remove = async (req, res) => {
    try {
        await db.query('UPDATE categories SET active = false WHERE id = ?', [req.params.id]);
        res.json({ message: 'Categoria removida com sucesso' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
