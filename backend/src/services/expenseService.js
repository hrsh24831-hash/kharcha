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
import { AppError } from '../utils/errors.js';

function formatExpense(expense) {
  if (!expense) return null;
  return {
    ...expense,
    amount_rupees: paiseToRupees(expense.amount_paise)
  };
}

async function addExpense(userId, idempotencyKey, { categoryId, amount, description }) {
  // 1. Check if this user already submitted with this idempotency key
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
    throw new AppError('Expense not found', 404);
  }

  if (user.role === 'EMPLOYEE' && expense.user_id !== user.userId) {
    throw new AppError('Access denied: You do not own this expense', 403);
  }

  if (user.role === 'MANAGER' && expense.user_id !== user.userId && expense.employee_manager_id !== user.userId) {
    throw new AppError('Access denied: You can only view your own or your team expenses', 403);
  }

  return formatExpense(expense);
}

async function getAllExpenses(user, queryParams) {
  const page = queryParams.page || 1;
  const limit = queryParams.limit || 10;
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
    throw new AppError('Expense not found', 404);
  }

  if (existing.user_id !== user.userId) {
    throw new AppError('Access denied: You can only edit your own expenses', 403);
  }

  if (existing.status !== 'PENDING') {
    throw new AppError(`Cannot edit expense with status: ${existing.status}`, 400);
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
    throw new AppError('Expense not found', 404);
  }

  if (existing.user_id !== user.userId) {
    throw new AppError('Access denied: You can only delete your own expenses', 403);
  }

  if (existing.status !== 'PENDING') {
    throw new AppError(`Cannot delete expense with status: ${existing.status}`, 400);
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
