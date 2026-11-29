import crypto from 'crypto';
import { findExpenseById, findExpenseWithHierarchy, updateReceiptPath } from '../repositories/expenseRepository.js';
import {
  createSignedUploadUrl,
  fileExists,
  deleteFile,
  createSignedDownloadUrl
} from '../services/storageService.js';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const receiptController = {

  // Route 1: POST /expenses/:id/receipt/upload-url
  getUploadUrl: async function (req, res) {
    try {
      const expenseId = req.params.id;
      const { contentType, fileSize } = req.body;

      // 1. Validate MIME type
      if (!contentType || !ALLOWED_MIME_TYPES.includes(contentType)) {
        return res.status(400).json({
          message: 'Invalid file type. Only JPEG, PNG, and PDF files are allowed.'
        });
      }

      // 2. Validate declared file size
      if (!fileSize || fileSize > MAX_FILE_SIZE_BYTES) {
        return res.status(400).json({
          message: 'File size exceeds maximum limit of 5 MB.'
        });
      }

      // 3. Find expense and verify ownership + status
      const expense = await findExpenseById(expenseId);
      if (!expense) {
        return res.status(404).json({ message: 'Expense not found' });
      }

      if (expense.user_id !== req.user.userId) {
        return res.status(403).json({ message: 'Access denied: You do not own this expense' });
      }

      if (expense.status !== 'PENDING') {
        return res.status(400).json({
          message: `Cannot upload receipt for an expense with status: ${expense.status}`
        });
      }

      // 4. Generate random file path: userId/expenseId/<random>.<ext>
      const extensionMap = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'application/pdf': 'pdf'
      };
      const ext = extensionMap[contentType];
      const randomString = crypto.randomBytes(8).toString('hex');
      const filePath = `${req.user.userId}/${expenseId}/${randomString}.${ext}`;

      // 5. Generate signed upload URL from Supabase Storage
      const signedData = await createSignedUploadUrl(filePath);

      res.status(200).json({
        message: 'Signed upload URL generated successfully',
        signedUrl: signedData.signedUrl,
        token: signedData.token,
        path: filePath
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Route 2: POST /expenses/:id/receipt/confirm
  confirmUpload: async function (req, res) {
    try {
      const expenseId = req.params.id;
      const { path } = req.body;

      if (!path) {
        return res.status(400).json({ message: 'File path is required' });
      }

      // 1. Ensure path strictly belongs to this user and expense
      const expectedPrefix = `${req.user.userId}/${expenseId}/`;
      if (!path.startsWith(expectedPrefix)) {
        return res.status(400).json({
          message: 'Security error: File path does not match this expense'
        });
      }

      // 2. Verify expense exists and belongs to this user
      const expense = await findExpenseById(expenseId);
      if (!expense) {
        return res.status(404).json({ message: 'Expense not found' });
      }

      if (expense.user_id !== req.user.userId) {
        return res.status(403).json({ message: 'Access denied: You do not own this expense' });
      }

      // 3. Verify file actually exists in Supabase bucket
      const exists = await fileExists(path);
      if (!exists) {
        return res.status(400).json({
          message: 'Verification failed: File was not uploaded to the bucket'
        });
      }

      // 4. If an old receipt existed, delete it from storage
      if (expense.receipt_path && expense.receipt_path !== path) {
        await deleteFile(expense.receipt_path);
      }

      // 5. Save the confirmed path in database
      const updated = await updateReceiptPath(expenseId, path);

      res.status(200).json({
        message: 'Receipt upload confirmed successfully',
        receipt_path: updated.receipt_path
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // Route 3: GET /expenses/:id/receipt
  getDownloadUrl: async function (req, res) {
    try {
      const expenseId = req.params.id;

      // 1. Fetch expense with owner's manager_id
      const expense = await findExpenseWithHierarchy(expenseId);
      if (!expense) {
        return res.status(404).json({ message: 'Expense not found' });
      }

      if (!expense.receipt_path) {
        return res.status(404).json({ message: 'No receipt uploaded for this expense' });
      }

      // 2. Authorization check: Owner OR Owner's Manager OR Admin
      const isOwner = expense.user_id === req.user.userId;
      const isManager = expense.employee_manager_id === req.user.userId && req.user.role === 'MANAGER';
      const isAdmin = req.user.role === 'ADMIN';

      if (!isOwner && !isManager && !isAdmin) {
        return res.status(403).json({
          message: 'Access denied: You do not have permission to view this receipt'
        });
      }

      // 3. Generate a temporary signed download URL valid for 60 seconds
      const downloadUrl = await createSignedDownloadUrl(expense.receipt_path, 60);

      res.status(200).json({
        message: 'Download URL generated (valid for 60 seconds)',
        downloadUrl: downloadUrl
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

};

export default receiptController;
