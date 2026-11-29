import {
  findPendingTeamExpenses,
  findExpenseWithManager,
  processExpenseDecision
} from '../repositories/approvalRepository.js';
import { paiseToRupees } from '../utils/money.js';
import { AppError } from '../utils/errors.js';

function formatExpense(expense) {
  if (!expense) return null;
  return {
    ...expense,
    amount_rupees: paiseToRupees(expense.amount_paise)
  };
}

async function getPendingTeamExpenses(managerId) {
  const expenses = await findPendingTeamExpenses(managerId);
  return expenses.map(formatExpense);
}

async function approveExpense(expenseId, managerId, comment) {
  const expense = await findExpenseWithManager(expenseId);

  if (!expense) {
    throw new AppError('Expense not found', 404);
  }

  // Rule 1: A manager cannot approve their own expense
  if (expense.user_id === managerId) {
    throw new AppError('Access denied: You cannot approve your own expense', 403);
  }

  // Rule 2: Only the direct manager of this employee can approve
  if (expense.manager_id !== managerId) {
    throw new AppError('Access denied: You are not the assigned manager for this employee', 403);
  }

  // Rule 3: Only PENDING expenses can be acted upon
  if (expense.status !== 'PENDING') {
    throw new AppError(`Cannot approve an expense that is already ${expense.status}`, 400);
  }

  const reviewComment = comment || 'Approved';
  const updated = await processExpenseDecision(expenseId, managerId, 'APPROVED', reviewComment);
  return formatExpense(updated);
}

async function rejectExpense(expenseId, managerId, comment) {
  const expense = await findExpenseWithManager(expenseId);

  if (!expense) {
    throw new AppError('Expense not found', 404);
  }

  // Rule 1: Cannot reject own expense
  if (expense.user_id === managerId) {
    throw new AppError('Access denied: You cannot reject your own expense', 403);
  }

  // Rule 2: Only direct manager can reject
  if (expense.manager_id !== managerId) {
    throw new AppError('Access denied: You are not the assigned manager for this employee', 403);
  }

  // Rule 3: Must be PENDING
  if (expense.status !== 'PENDING') {
    throw new AppError(`Cannot reject an expense that is already ${expense.status}`, 400);
  }

  const updated = await processExpenseDecision(expenseId, managerId, 'REJECTED', comment.trim());
  return formatExpense(updated);
}

export {
  getPendingTeamExpenses,
  approveExpense,
  rejectExpense
};
