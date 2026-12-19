const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const AppError = require('../utils/AppError');

const ALLOWED_FIELDS = ['title', 'amount', 'category', 'date', 'note'];
const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

// Only accept known fields from the request body (prevents mass assignment).
const pickFields = (body) =>
  ALLOWED_FIELDS.reduce((acc, key) => {
    if (body[key] !== undefined) acc[key] = body[key];
    return acc;
  }, {});

// Converts "2026-03" into a { $gte, $lt } date range.
const monthRange = (month) => {
  if (!MONTH_REGEX.test(month)) {
    throw new AppError('month must be in YYYY-MM format', 400);
  }
  const [year, m] = month.split('-').map(Number);
  const start = new Date(0);
  start.setUTCFullYear(year, m - 1, 1);
  const end = new Date(0);
  end.setUTCFullYear(year, m, 1);
  return { $gte: start, $lt: end };
};

const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid expense id', 400);
};

// Wraps async handlers so thrown errors reach the error middleware.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.createExpense = wrap(async (req, res) => {
  const expense = await Expense.create(pickFields(req.body));
  res.status(201).json({ success: true, data: expense, message: 'Expense created' });
});

exports.getExpenses = wrap(async (req, res) => {
  const { category, month } = req.query;
  const sortBy = req.query.sortBy === undefined ? 'date' : req.query.sortBy;
  const order = req.query.order === undefined ? 'desc' : req.query.order;
  if (!['date', 'amount'].includes(sortBy)) {
    throw new AppError('sortBy must be date or amount', 400);
  }
  if (!['asc', 'desc'].includes(order)) {
    throw new AppError('order must be asc or desc', 400);
  }
  const direction = order === 'asc' ? 1 : -1;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

  const filter = {};
  if (category) filter.category = category;
  if (month) filter.date = monthRange(month);

  const sort = {
    [sortBy]: direction,
    ...(sortBy === 'date' ? { createdAt: -1 } : { date: -1, createdAt: -1 }),
  };
  const [items, total] = await Promise.all([
    Expense.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Expense.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

exports.getExpense = wrap(async (req, res) => {
  checkId(req.params.id);
  const expense = await Expense.findById(req.params.id);
  if (!expense) throw new AppError('Expense not found', 404);
  res.json({ success: true, data: expense });
});

exports.updateExpense = wrap(async (req, res) => {
  checkId(req.params.id);
  const expense = await Expense.findByIdAndUpdate(req.params.id, pickFields(req.body), {
    new: true,
    runValidators: true,
  });
  if (!expense) throw new AppError('Expense not found', 404);
  res.json({ success: true, data: expense, message: 'Expense updated' });
});

exports.deleteExpense = wrap(async (req, res) => {
  checkId(req.params.id);
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) throw new AppError('Expense not found', 404);
  res.json({ success: true, message: 'Expense deleted' });
});

// Total spent and per-category totals using MongoDB aggregation.
exports.getSummary = wrap(async (req, res) => {
  const match = {};
  if (req.query.month) match.date = monthRange(req.query.month);

  const byCategory = await Expense.aggregate([
    { $match: match },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);

  const total = byCategory.reduce((sum, c) => sum + c.total, 0);
  res.json({
    success: true,
    data: {
      total: Math.round(total * 100) / 100,
      count: byCategory.reduce((sum, c) => sum + c.count, 0),
      byCategory: byCategory.map((c) => ({
        category: c._id,
        total: Math.round(c.total * 100) / 100,
        count: c.count,
      })),
    },
  });
});
