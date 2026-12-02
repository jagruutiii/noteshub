const express = require('express');
const jwt = require('jsonwebtoken');
const Note = require('../models/Note');
const router = express.Router();

// Auth check - token verify karne
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Saglya notes baghne
router.get('/', auth, async (req, res) => {
  const notes = await Note.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json(notes);
});

// Navin note banavne
router.post('/', auth, async (req, res) => {
  const note = await Note.create({ ...req.body, user: req.userId });
  res.json(note);
});

// Note update karne
router.put('/:id', auth, async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    req.body,
    { new: true }
  );
  res.json(note);
});

// Note delete karne
router.delete('/:id', auth, async (req, res) => {
  await Note.findOneAndDelete({ _id: req.params.id, user: req.userId });
  res.json({ message: 'Deleted' });
});

module.exports = router;