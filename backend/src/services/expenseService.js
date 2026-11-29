import {
  findExpenseByIdempotencyKey,
  createExpense,
  findExpenseById,
  listExpenses,
  countExpenses,
  updateExpense,
  deleteExpense
} from '../repositories/expenseRepository.js';
import { rupeesToPaise, paiseToRupees } from '../utils/money.js';

function formatExpense(expense) {
  if (!expense) return null;
  return {
    ...expense,
    amount_rupees: paiseToRupees(expense.amount_paise)
  };
}

async function addExpense(userId, idempotencyKey, { categoryId, amount, description }) {
  if (!categoryId || !amount) {
    const error = new Error('Category and amount are required');
    error.statusCode = 400;
    throw error;
  }

  // 1. First check if this user already submitted with this idempotency key
  const existing = await findExpenseByIdempotencyKey(userId, idempotencyKey);
  if (existing) {
    return {
      expense: formatExpense(existing),
      isNew: false
    };
  }

  const amountPaise = rupeesToPaise(amount);

  try {
    // 2. Attempt to create the new expense
    const newExpense = await createExpense(userId, categoryId, amountPaise, description, idempotencyKey);
    return {
      expense: formatExpense(newExpense),
      isNew: true
    };
  } catch (error) {
    // 3. PostgreSQL error code '23505' means UNIQUE violation (race condition duplicate)
    if (error.code === '23505') {
      const concurrentExpense = await findExpenseByIdempotencyKey(userId, idempotencyKey);
      if (concurrentExpense) {
        return {
          expense: formatExpense(concurrentExpense),
          isNew: false
        };
      }
    }
    throw error;
  }
}

async function getExpenseById(id, user) {
  const expense = await findExpenseById(id);

  if (!expense) {
    const error = new Error('Expense not found');
    error.statusCode = 404;
    throw error;
  }

  if (user.role === 'EMPLOYEE' && expense.user_id !== user.userId) {
    const error = new Error('Access denied: You do not own this expense');
    error.statusCode = 403;
    throw error;
  }

  return formatExpense(expense);
}

async function getAllExpenses(user, queryParams) {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = parseInt(queryParams.limit, 10) || 10;
  const offset = (page - 1) * limit;

  const filters = {
    userId: user.userId,
    role: user.role,
    status: queryParams.status,
    categoryId: queryParams.categoryId,
    fromDate: queryParams.fromDate,
    toDate: queryParams.toDate,
    limit,
    offset
  };

  const [expenses, totalCount] = await Promise.all([
    listExpenses(filters),
    countExpenses(filters)
  ]);

  return {
    data: expenses.map(formatExpense),
    pagination: {
      totalItems: totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
      limit
    }
  };
}

async function modifyExpense(id, user, { categoryId, amount, description }) {
  const existing = await findExpenseById(id);

  if (!existing) {
    const error = new Error('Expense not found');
    error.statusCode = 404;
    throw error;
  }

  if (existing.user_id !== user.userId) {
    const error = new Error('Access denied: You can only edit your own expenses');
    error.statusCode = 403;
    throw error;
  }

  if (existing.status !== 'PENDING') {
    const error = new Error(`Cannot edit expense with status: ${existing.status}`);
    error.statusCode = 400;
    throw error;
  }

  const amountPaise = amount ? rupeesToPaise(amount) : existing.amount_paise;
  const newCategoryId = categoryId || existing.category_id;
  const newDescription = description !== undefined ? description : existing.description;

  const updated = await updateExpense(id, newCategoryId, amountPaise, newDescription);
  return formatExpense(updated);
}

async function removeExpense(id, user) {
  const existing = await findExpenseById(id);

  if (!existing) {
    const error = new Error('Expense not found');
    error.statusCode = 404;
    throw error;
  }

  if (existing.user_id !== user.userId) {
    const error = new Error('Access denied: You can only delete your own expenses');
    error.statusCode = 403;
    throw error;
  }

  if (existing.status !== 'PENDING') {
    const error = new Error(`Cannot delete expense with status: ${existing.status}`);
    error.statusCode = 400;
    throw error;
  }

  await deleteExpense(id);
  return { message: 'Expense deleted successfully' };
}

export {
  addExpense,
  getExpenseById,
  getAllExpenses,
  modifyExpense,
  removeExpense
};
