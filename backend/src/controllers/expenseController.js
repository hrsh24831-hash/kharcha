import {
  addExpense,
  getExpenseById,
  getAllExpenses,
  modifyExpense,
  removeExpense
} from '../services/expenseService.js';
import { asyncHandler, AppError } from '../utils/errors.js';

const expenseController = {

  create: asyncHandler(async function (req, res) {
    const idempotencyKey = req.headers['idempotency-key'];

    if (!idempotencyKey || idempotencyKey.trim() === '') {
      throw new AppError('Idempotency-Key header is required for creating an expense', 400);
    }

    const result = await addExpense(req.user.userId, idempotencyKey.trim(), req.body);
    const statusCode = result.isNew ? 201 : 200;
    res.status(statusCode).json({ success: true, expense: result.expense });
  }),

  list: asyncHandler(async function (req, res) {
    const result = await getAllExpenses(req.user, req.query);
    res.status(200).json({ success: true, ...result });
  }),

  getOne: asyncHandler(async function (req, res) {
    const expense = await getExpenseById(req.params.id, req.user);
    res.status(200).json({ success: true, expense });
  }),

  update: asyncHandler(async function (req, res) {
    const updated = await modifyExpense(req.params.id, req.user, req.body);
    res.status(200).json({ success: true, expense: updated });
  }),

  remove: asyncHandler(async function (req, res) {
    const result = await removeExpense(req.params.id, req.user);
    res.status(200).json({ success: true, ...result });
  })

};

export default expenseController;
