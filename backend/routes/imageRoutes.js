import { Router } from 'express';
import ProductImage from '../models/ProductImage.js';

const router = Router();

router.get('/:id', async (req, res) => {
  if (!/^[a-f0-9]{24}$/i.test(req.params.id)) return res.status(404).end();
  const image = await ProductImage.findById(req.params.id).select('contentType data');
  if (!image) return res.status(404).end();
  res.set('Content-Type', image.contentType);
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(image.data);
});

export default router;
