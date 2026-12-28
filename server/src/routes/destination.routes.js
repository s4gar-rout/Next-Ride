import express from 'express';
import {
    getAllDestinations,
    getDestinationBySlug,
} from '../controllers/destination.controller.js';

const router = express.Router();

router.get('/', getAllDestinations);
router.get('/:slug', getDestinationBySlug);

export default router;
