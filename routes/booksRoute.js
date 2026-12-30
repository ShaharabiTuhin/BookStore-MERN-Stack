import express from 'express';
import mongoose from 'mongoose';
import { Book } from '../models/bookModel.js';

const router = express.Router();

function cleanBook(body) {
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const author = typeof body?.author === 'string' ? body.author.trim() : '';
  const publishYear = Number(body?.publishYear);
  if (!title || !author || !Number.isInteger(publishYear) || publishYear < 0 || publishYear > 2100) return null;
  return { title: title.slice(0,200), author: author.slice(0,120), publishYear };
}
const badId = (id) => !mongoose.isValidObjectId(id);

router.post('/', async (request, response) => {
  const data = cleanBook(request.body);
  if (!data) return response.status(400).send({ message: 'Send valid title, author and publishYear (0-2100)' });
  try { return response.status(201).send(await Book.create(data)); }
  catch (e) { return response.status(500).send({ message: e.message }); }
});

router.get('/', async (request, response) => {
  try {
    const q = typeof request.query.q === 'string' ? request.query.q.trim().slice(0,80) : '';
    const filter = q ? { $or: [
      { title: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'), $options: 'i' } },
      { author: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'), $options: 'i' } },
    ]} : {};
    const books = await Book.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    return response.status(200).json({ count: books.length, data: books });
  } catch (e) { return response.status(500).send({ message: e.message }); }
});

router.get('/:id', async (request, response) => {
  if (badId(request.params.id)) return response.status(400).send({ message: 'Invalid book id' });
  try {
    const book = await Book.findById(request.params.id).lean();
    if (!book) return response.status(404).json({ message: 'Book not found' });
    return response.status(200).json(book);
  } catch (e) { return response.status(500).send({ message: e.message }); }
});

router.put('/:id', async (request, response) => {
  if (badId(request.params.id)) return response.status(400).send({ message: 'Invalid book id' });
  const data = cleanBook(request.body);
  if (!data) return response.status(400).send({ message: 'Send valid title, author and publishYear (0-2100)' });
  try {
    const result = await Book.findByIdAndUpdate(request.params.id, data, { new: true, runValidators: true });
    if (!result) return response.status(404).json({ message: 'Book not found' });
    return response.status(200).send({ message: 'Book updated successfully' });
  } catch (e) { return response.status(500).send({ message: e.message }); }
});

router.delete('/:id', async (request, response) => {
  if (badId(request.params.id)) return response.status(400).send({ message: 'Invalid book id' });
  try {
    const result = await Book.findByIdAndDelete(request.params.id);
    if (!result) return response.status(404).json({ message: 'Book not found' });
    return response.status(200).send({ message: 'Book deleted successfully' });
  } catch (e) { return response.status(500).send({ message: e.message }); }
});

export default router;
