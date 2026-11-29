import { register, login, getUserById } from '../services/authService.js';
import { asyncHandler } from '../utils/errors.js';

const authController = {

  register: asyncHandler(async function (req, res) {
    const { name, email, password } = req.body;
    const newUser = await register(name, email, password);
    res.status(201).json({ success: true, user: newUser });
  }),

  login: asyncHandler(async function (req, res) {
    const { email, password } = req.body;
    const token = await login(email, password);
    res.status(200).json({ success: true, token: token });
  }),

  me: asyncHandler(async function (req, res) {
    const user = await getUserById(req.user.userId);
    res.status(200).json({ success: true, user: user });
  })

};

export default authController;
