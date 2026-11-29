import {
  addExpense,
  getExpenseById,
  getAllExpenses,
  modifyExpense,
  removeExpense
} from '../services/expenseService.js';

const expenseController = {

  create: async function (req, res) {
    try {
      // 1. Read Idempotency-Key from HTTP request headers
      const idempotencyKey = req.headers['idempotency-key'];

      // 2. Reject request if the header is missing
      if (!idempotencyKey || idempotencyKey.trim() === '') {
        return res.status(400).json({
          message: 'Idempotency-Key header is required for creating an expense'
        });
      }

      // 3. Delegate to service layer
      const result = await addExpense(req.user.userId, idempotencyKey.trim(), req.body);

      // 4. Return 201 if freshly created, 200 if returning existing idempotent result
      const statusCode = result.isNew ? 201 : 200;
      res.status(statusCode).json({ expense: result.expense });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ message: error.message });
    }
  },

  list: async function (req, res) {
    try {
      const result = await getAllExpenses(req.user, req.query);
      res.status(200).json(result);
    } catch (error) {
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ message: error.message });
    }
  },

  getOne: async function (req, res) {
    try {
      const expense = await getExpenseById(req.params.id, req.user);
      res.status(200).json({ expense });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ message: error.message });
    }
  },

  update: async function (req, res) {
    try {
      const updated = await modifyExpense(req.params.id, req.user, req.body);
      res.status(200).json({ expense: updated });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ message: error.message });
    }
  },

  remove: async function (req, res) {
    try {
      const result = await removeExpense(req.params.id, req.user);
      res.status(200).json(result);
    } catch (error) {
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ message: error.message });
    }
  }

};

export default expenseController;
