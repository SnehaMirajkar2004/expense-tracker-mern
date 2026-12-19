const router = require('express').Router();
const c = require('../controllers/expenseController');

// NOTE: /summary must be declared before /:id or "summary" is treated as an id.
router.get('/summary', c.getSummary);
router.route('/').get(c.getExpenses).post(c.createExpense);
router.route('/:id').get(c.getExpense).put(c.updateExpense).delete(c.deleteExpense);

module.exports = router;
