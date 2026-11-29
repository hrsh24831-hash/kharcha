import crypto from 'crypto';
import { findExpenseById, findExpenseWithHierarchy, updateReceiptPath } from '../repositories/expenseRepository.js';
import {
  createSignedUploadUrl,
  fileExists,
  deleteFile,
  createSignedDownloadUrl
} from '../services/storageService.js';
import { asyncHandler, AppError } from '../utils/errors.js';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const receiptController = {

  // Route 1: POST /expenses/:id/receipt/upload-url
  getUploadUrl: asyncHandler(async function (req, res) {
    const expenseId = req.params.id;
    const { contentType, fileSize } = req.body;

    if (!contentType || !ALLOWED_MIME_TYPES.includes(contentType)) {
      throw new AppError('Invalid file type. Only JPEG, PNG, and PDF files are allowed.', 400);
    }

    if (!fileSize || fileSize > MAX_FILE_SIZE_BYTES) {
      throw new AppError('File size exceeds maximum limit of 5 MB.', 400);
    }

    const expense = await findExpenseById(expenseId);
    if (!expense) {
      throw new AppError('Expense not found', 404);
    }

    if (expense.user_id !== req.user.userId) {
      throw new AppError('Access denied: You do not own this expense', 403);
    }

    if (expense.status !== 'PENDING') {
      throw new AppError(`Cannot upload receipt for an expense with status: ${expense.status}`, 400);
    }

    const extensionMap = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'application/pdf': 'pdf'
    };
    const ext = extensionMap[contentType];
    const randomString = crypto.randomBytes(8).toString('hex');
    const filePath = `${req.user.userId}/${expenseId}/${randomString}.${ext}`;

    const signedData = await createSignedUploadUrl(filePath);

    res.status(200).json({
      success: true,
      message: 'Signed upload URL generated successfully',
      signedUrl: signedData.signedUrl,
      token: signedData.token,
      path: filePath
    });
  }),

  // Route 2: POST /expenses/:id/receipt/confirm
  confirmUpload: asyncHandler(async function (req, res) {
    const expenseId = req.params.id;
    const { path } = req.body;

    if (!path) {
      throw new AppError('File path is required', 400);
    }

    const expectedPrefix = `${req.user.userId}/${expenseId}/`;
    if (!path.startsWith(expectedPrefix)) {
      throw new AppError('Security error: File path does not match this expense', 400);
    }

    const expense = await findExpenseById(expenseId);
    if (!expense) {
      throw new AppError('Expense not found', 404);
    }

    if (expense.user_id !== req.user.userId) {
      throw new AppError('Access denied: You do not own this expense', 403);
    }

    const exists = await fileExists(path);
    if (!exists) {
      throw new AppError('Verification failed: File was not uploaded to the bucket', 400);
    }

    if (expense.receipt_path && expense.receipt_path !== path) {
      await deleteFile(expense.receipt_path);
    }

    const updated = await updateReceiptPath(expenseId, path);

    res.status(200).json({
      success: true,
      message: 'Receipt upload confirmed successfully',
      receipt_path: updated.receipt_path
    });
  }),

  // Route 3: GET /expenses/:id/receipt
  getDownloadUrl: asyncHandler(async function (req, res) {
    const expenseId = req.params.id;

    const expense = await findExpenseWithHierarchy(expenseId);
    if (!expense) {
      throw new AppError('Expense not found', 404);
    }

    if (!expense.receipt_path) {
      throw new AppError('No receipt uploaded for this expense', 404);
    }

    const isOwner = expense.user_id === req.user.userId;
    const isManager = expense.employee_manager_id === req.user.userId && req.user.role === 'MANAGER';
    const isAdmin = req.user.role === 'ADMIN';

    if (!isOwner && !isManager && !isAdmin) {
      throw new AppError('Access denied: You do not have permission to view this receipt', 403);
    }

    const downloadUrl = await createSignedDownloadUrl(expense.receipt_path, 60);

    res.status(200).json({
      success: true,
      message: 'Download URL generated (valid for 60 seconds)',
      downloadUrl: downloadUrl
    });
  })

};

export default receiptController;
