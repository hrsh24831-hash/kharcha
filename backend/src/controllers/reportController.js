import {
  fetchSummary,
  fetchByCategory,
  fetchMonthly,
  fetchTopSpenders
} from '../services/reportService.js';
import { asyncHandler } from '../utils/errors.js';

const reportController = {

  summary: asyncHandler(async function (req, res) {
    const data = await fetchSummary(req.user, req.query);
    res.status(200).json({ success: true, data });
  }),

  byCategory: asyncHandler(async function (req, res) {
    const data = await fetchByCategory(req.user, req.query);
    res.status(200).json({ success: true, data });
  }),

  monthly: asyncHandler(async function (req, res) {
    const data = await fetchMonthly(req.user, req.query);
    res.status(200).json({ success: true, data });
  }),

  topSpenders: asyncHandler(async function (req, res) {
    const data = await fetchTopSpenders(req.user, req.query);
    res.status(200).json({ success: true, data });
  })

};

export default reportController;
