import {
  getSummaryReport,
  getByCategoryReport,
  getMonthlyReport,
  getTopSpendersReport
} from '../repositories/reportRepository.js';
import { paiseToRupees } from '../utils/money.js';

async function fetchSummary(user, { fromDate, toDate }) {
  const summary = await getSummaryReport({
    userId: user.userId,
    role: user.role,
    fromDate,
    toDate
  });

  return {
    current_month_approved_paise: summary.current_month_approved_paise,
    current_month_approved_rupees: paiseToRupees(summary.current_month_approved_paise),
    total_approved_paise: summary.total_approved_paise,
    total_approved_rupees: paiseToRupees(summary.total_approved_paise),
    counts: {
      pending: parseInt(summary.pending_count, 10),
      approved: parseInt(summary.approved_count, 10),
      rejected: parseInt(summary.rejected_count, 10),
      total: parseInt(summary.total_count, 10)
    }
  };
}

async function fetchByCategory(user, { fromDate, toDate }) {
  const rows = await getByCategoryReport({
    userId: user.userId,
    role: user.role,
    fromDate,
    toDate
  });

  return rows.map(row => ({
    category_id: row.category_id,
    category_name: row.category_name,
    total_paise: row.total_paise,
    total_rupees: paiseToRupees(row.total_paise),
    expense_count: parseInt(row.expense_count, 10)
  }));
}

async function fetchMonthly(user, { fromDate, toDate }) {
  const rows = await getMonthlyReport({
    userId: user.userId,
    role: user.role,
    fromDate,
    toDate
  });

  return rows.map(row => ({
    month_key: row.month_key,
    month_label: row.month_label,
    total_paise: row.total_paise,
    total_rupees: paiseToRupees(row.total_paise),
    expense_count: parseInt(row.expense_count, 10)
  }));
}

async function fetchTopSpenders(user, { fromDate, toDate }) {
  const rows = await getTopSpendersReport({
    userId: user.userId,
    role: user.role,
    fromDate,
    toDate
  });

  return rows.map(row => ({
    user_id: row.user_id,
    user_name: row.user_name,
    user_email: row.user_email,
    total_paise: row.total_paise,
    total_rupees: paiseToRupees(row.total_paise),
    approved_expense_count: parseInt(row.approved_expense_count, 10)
  }));
}

export {
  fetchSummary,
  fetchByCategory,
  fetchMonthly,
  fetchTopSpenders
};
