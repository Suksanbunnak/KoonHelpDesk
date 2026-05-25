import express from 'express';
import { login, getMe } from '../controllers/authController';

const router = express.Router();

router.post('/login', login);
router.get('/me', getMe);

export default router;
