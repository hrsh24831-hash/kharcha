import {
  findPendingTeamExpenses,
  findExpenseWithManager,
  processExpenseDecision
} from '../repositories/approvalRepository.js';
import { paiseToRupees } from '../utils/money.js';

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
    const error = new Error('Expense not found');
    error.statusCode = 404;
    throw error;
  }

  // Rule 1: A manager cannot approve their own expense
  if (expense.user_id === managerId) {
    const error = new Error('Access denied: You cannot approve your own expense');
    error.statusCode = 403;
    throw error;
  }

  // Rule 2: Only the direct manager of this employee can approve
  if (expense.manager_id !== managerId) {
    const error = new Error('Access denied: You are not the assigned manager for this employee');
    error.statusCode = 403;
    throw error;
  }

  // Rule 3: Only PENDING expenses can be acted upon
  if (expense.status !== 'PENDING') {
    const error = new Error(`Cannot approve an expense that is already ${expense.status}`);
    error.statusCode = 400;
    throw error;
  }

  const reviewComment = comment || 'Approved';
  const updated = await processExpenseDecision(expenseId, managerId, 'APPROVED', reviewComment);
  return formatExpense(updated);
}

async function rejectExpense(expenseId, managerId, comment) {
  const expense = await findExpenseWithManager(expenseId);

  if (!expense) {
    const error = new Error('Expense not found');
    error.statusCode = 404;
    throw error;
  }

  // Rule 1: Cannot reject own expense
  if (expense.user_id === managerId) {
    const error = new Error('Access denied: You cannot reject your own expense');
    error.statusCode = 403;
    throw error;
  }

  // Rule 2: Only direct manager can reject
  if (expense.manager_id !== managerId) {
    const error = new Error('Access denied: You are not the assigned manager for this employee');
    error.statusCode = 403;
    throw error;
  }

  // Rule 3: Reject MUST have a comment
  if (!comment || comment.trim() === '') {
    const error = new Error('A rejection reason/comment is required');
    error.statusCode = 400;
    throw error;
  }

  // Rule 4: Must be PENDING
  if (expense.status !== 'PENDING') {
    const error = new Error(`Cannot reject an expense that is already ${expense.status}`);
    error.statusCode = 400;
    throw error;
  }

  const updated = await processExpenseDecision(expenseId, managerId, 'REJECTED', comment.trim());
  return formatExpense(updated);
}

export {
  getPendingTeamExpenses,
  approveExpense,
  rejectExpense
};
