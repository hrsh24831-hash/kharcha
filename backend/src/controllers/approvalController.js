import {
  getPendingTeamExpenses,
  approveExpense,
  rejectExpense
} from '../services/approvalService.js';
import { asyncHandler } from '../utils/errors.js';

const approvalController = {

  listPending: asyncHandler(async function (req, res) {
    const expenses = await getPendingTeamExpenses(req.user.userId);
    res.status(200).json({ success: true, data: expenses });
  }),

  approve: asyncHandler(async function (req, res) {
    const { id } = req.params;
    const { comment } = req.body;
    const updated = await approveExpense(id, req.user.userId, comment);
    res.status(200).json({
      success: true,
      message: 'Expense approved successfully',
      expense: updated
    });
  }),

  reject: asyncHandler(async function (req, res) {
    const { id } = req.params;
    const { comment } = req.body;
    const updated = await rejectExpense(id, req.user.userId, comment);
    res.status(200).json({
      success: true,
      message: 'Expense rejected successfully',
      expense: updated
    });
  })

};

export default approvalController;
