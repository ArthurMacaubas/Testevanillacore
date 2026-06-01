const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

/**
 * POST /api/auth/register
 */
exports.register = async (req, res) => {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }

    if (password.length < 6) {
        return res.status(400).json({ error: 'Senha deve ter no mínimo 6 caracteres' });
    }

    try {
        // Verificar se email já existe
        const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(409).json({ error: 'Email já cadastrado' });
        }

        const password_hash = await bcrypt.hash(password, 10);

        await db.query(
            'INSERT INTO users (id, name, email, password_hash, phone) VALUES (UUID(), ?, ?, ?, ?)',
            [name, email, password_hash, phone || null]
        );

        const [rows] = await db.query('SELECT id, name, email, role FROM users WHERE email = ?', [email]);
        const user = rows[0];

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, name: user.name },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({ user, token });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * POST /api/auth/login
 */
exports.login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    try {
        const [rows] = await db.query(
            'SELECT id, name, email, password_hash, role, active FROM users WHERE email = ?',
            [email]
        );

        if (rows.length === 0) {
            return res.status(401).json({ error: 'Email ou senha inválidos' });
        }

        const user = rows[0];

        if (!user.active) {
            return res.status(401).json({ error: 'Conta desativada' });
        }

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
            return res.status(401).json({ error: 'Email ou senha inválidos' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, name: user.name },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const { password_hash, ...userSafe } = user;
        res.json({ user: userSafe, token });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * GET /api/auth/me  (requer token)
 */
exports.me = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT id, name, email, phone, role, profile_image, created_at FROM users WHERE id = ?',
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
