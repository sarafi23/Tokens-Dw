const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// POST /api/register
router.post('/register', async (req, res) => {
  try {
    const { nombre, email, user, pass } = req.body;

    if (!nombre || !email || !user || !pass) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Formato de email inválido' });
    }

    if (pass.length < 8) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
    }

    const emailExiste = await User.findOne({ email });
    if (emailExiste) {
      return res.status(409).json({ error: 'El email ya está registrado' });
    }

    const userExiste = await User.findOne({ user });
    if (userExiste) {
      return res.status(409).json({ error: 'El nombre de usuario ya existe' });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(pass, salt);

    const nuevo = await User.create({ nombre, email, user, pass: hash });

    const token = jwt.sign(
      { id: nuevo._id, user: nuevo.user },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(201).json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/login
router.post('/login', async (req, res) => {
  try {
    const { user, pass } = req.body;

    if (!user || !pass) {
      return res.status(400).json({ error: 'Usuario/email y contraseña requeridos' });
    }

    const encontrado = await User.findOne({
      $or: [{ user }, { email: user.toLowerCase() }],
    });

    if (!encontrado) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const coincide = await bcrypt.compare(pass, encontrado.pass);
    if (!coincide) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: encontrado._id, user: encontrado.user },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({
      token,
      usuario: {
        nombre: encontrado.nombre,
        email: encontrado.email,
        user: encontrado.user,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/perfil — Protegida
router.get('/perfil', authMiddleware, async (req, res) => {
  try {
    const usuario = await User.findById(req.usuario.id).select('-pass');
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json({
      nombre: usuario.nombre,
      email: usuario.email,
      user: usuario.user,
      _id: usuario._id,
      createdAt: usuario.createdAt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
