import {
  getPendingTeamExpenses,
  approveExpense,
  rejectExpense
} from '../services/approvalService.js';

const approvalController = {

  listPending: async function (req, res) {
    try {
      const expenses = await getPendingTeamExpenses(req.user.userId);
      res.status(200).json({ data: expenses });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ message: error.message });
    }
  },

  approve: async function (req, res) {
    try {
      const { id } = req.params;
      const { comment } = req.body;
      const updated = await approveExpense(id, req.user.userId, comment);
      res.status(200).json({
        message: 'Expense approved successfully',
        expense: updated
      });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ message: error.message });
    }
  },

  reject: async function (req, res) {
    try {
      const { id } = req.params;
      const { comment } = req.body;
      const updated = await rejectExpense(id, req.user.userId, comment);
      res.status(200).json({
        message: 'Expense rejected successfully',
        expense: updated
      });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ message: error.message });
    }
  }

};

export default approvalController;
