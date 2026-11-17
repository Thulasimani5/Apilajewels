const express = require('express');
const { getAll, getById, create, update, remove } = require('../controllers/qnaController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All Q&A routes require admin
router.use(protect, authorize('admin'));

router.route('/')
  .get(getAll)
  .post(create);

router.route('/:id')
  .get(getById)
  .put(update)
  .delete(remove);

module.exports = router;

