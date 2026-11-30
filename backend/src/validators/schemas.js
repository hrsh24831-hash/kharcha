import { z } from 'zod';

// 1. Auth Schemas
const registerSchema = z.object({
  name: z.string({ required_error: 'Name is required' }).trim().min(2, 'Name must be at least 2 characters'),
  email: z.string({ required_error: 'Email is required' }).trim().toLowerCase().email('Invalid email address'),
  password: z.string({ required_error: 'Password is required' }).min(6, 'Password must be at least 6 characters')
});

const loginSchema = z.object({
  email: z.string({ required_error: 'Email is required' }).trim().toLowerCase().email('Invalid email address'),
  password: z.string({ required_error: 'Password is required' }).min(1, 'Password cannot be empty')
});

// 2. Expense Schemas
const createExpenseSchema = z.object({
  categoryId: z.number({ required_error: 'Category ID is required' }).int().positive('Category ID must be a positive integer'),
  amount: z.number({ required_error: 'Amount is required' }).positive('Amount must be greater than 0'),
  description: z.string().trim().optional()
});

const updateExpenseSchema = z.object({
  categoryId: z.number().int().positive('Category ID must be a positive integer').optional(),
  amount: z.number().positive('Amount must be greater than 0').optional(),
  description: z.string().trim().optional()
});

// 3. Approval Schemas
const approveSchema = z.object({
  comment: z.string().trim().optional()
});

const rejectSchema = z.object({
  comment: z.string({ required_error: 'Rejection reason/comment is required' }).trim().min(3, 'Rejection comment must be at least 3 characters')
});

// 4. Query / Filter Schemas
const dateFilterSchema = z.object({
  fromDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'fromDate must be in YYYY-MM-DD format').optional(),
  toDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'toDate must be in YYYY-MM-DD format').optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional()
});

// 5. URL Param Schema (e.g. /expenses/:id)
const idParamSchema = z.object({
  id: z.coerce.number({ required_error: 'ID is required' }).int().positive('ID must be a positive integer')
});

const adminUpdateUserSchema = z.object({
  role: z.enum(['EMPLOYEE', 'MANAGER', 'ADMIN']).optional(),
  managerId: z.number().int().positive('Manager ID must be a positive integer').nullable().optional()
});

export {
  registerSchema,
  loginSchema,
  createExpenseSchema,
  updateExpenseSchema,
  approveSchema,
  rejectSchema,
  dateFilterSchema,
  idParamSchema,
  adminUpdateUserSchema
};
