const express = require('express');
const { isValid, isTaken, addUser } = require('./auth_users.js');
const { asyncHandler, getAllBooks, getBookByIsbn, searchBooks } = require('./helpers.js');

const public_users = express.Router();

// Register a new user
public_users.post('/register', asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (!isValid(username)) {
    return res.status(400).json({
      message: 'Username must be 3-30 characters, start with a letter, and use only letters, digits, "_", "." or "-"',
    });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' });
  }
  if (isTaken(username) || !(await addUser(username, password))) {
    return res.status(409).json({ message: 'Username already exists' });
  }
  res.status(201).json({ message: 'User registered, you can now log in' });
}));

// Get the book list available in the shop
public_users.get('/', asyncHandler(async (req, res) => {
  res.json(await getAllBooks());
}));

// Get book details based on ISBN
public_users.get('/isbn/:isbn', asyncHandler(async (req, res) => {
  const book = await getBookByIsbn(req.params.isbn);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  res.json(book);
}));

// Get books based on author or title
for (const field of ['author', 'title']) {
  public_users.get(`/${field}/:text`, asyncHandler(async (req, res) => {
    const matches = await searchBooks(field, req.params.text);
    if (Object.keys(matches).length === 0) {
      return res.status(404).json({ message: `No books found for that ${field}` });
    }
    res.json(matches);
  }));
}

// Get the reviews of a book
public_users.get('/review/:isbn', asyncHandler(async (req, res) => {
  const book = await getBookByIsbn(req.params.isbn);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  res.json(book.reviews);
}));

module.exports.general = public_users;
