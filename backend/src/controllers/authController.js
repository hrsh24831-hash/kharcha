import { register, login, getUserById } from '../services/authService.js';

const authController = {

  register: async function (req, res) {
    try {
      const { name, email, password } = req.body;
      const newUser = await register(name, email, password);
      res.status(201).json({ user: newUser });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ message: error.message });
    }
  },

  login: async function (req, res) {
    try {
      const { email, password } = req.body;
      const token = await login(email, password);
      res.status(200).json({ token: token });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ message: error.message });
    }
  },

  me: async function (req, res) {
    try {
      const user = await getUserById(req.user.userId);
      res.status(200).json({ user: user });
    } catch (error) {
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ message: error.message });
    }
  }

};

export default authController;
