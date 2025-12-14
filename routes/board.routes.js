const express = require('express');
const router = express.Router();
const { getBoard, moveCard, createCard } = require('../controllers/board.controller');

router.get('/board', getBoard);

router.post('/cards/move', moveCard);

router.post('/cards', createCard);

module.exports = router;