import {
  fetchSummary,
  fetchByCategory,
  fetchMonthly,
  fetchTopSpenders
} from '../services/reportService.js';

const reportController = {

  summary: async function (req, res) {
    try {
      const data = await fetchSummary(req.user, req.query);
      res.status(200).json({ data });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  byCategory: async function (req, res) {
    try {
      const data = await fetchByCategory(req.user, req.query);
      res.status(200).json({ data });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  monthly: async function (req, res) {
    try {
      const data = await fetchMonthly(req.user, req.query);
      res.status(200).json({ data });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  topSpenders: async function (req, res) {
    try {
      const data = await fetchTopSpenders(req.user, req.query);
      res.status(200).json({ data });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

};

export default reportController;
