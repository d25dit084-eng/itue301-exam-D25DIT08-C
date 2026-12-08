const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const publicCustomer = (c) => ({ id: c._id, name: c.name, email: c.email, phone: c.phone, role: c.role });

// POST /auth/register - role is ALWAYS customer; any client-sent role is ignored
exports.register = async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }
  const hash = await bcrypt.hash(password, 10);
  const customer = await Customer.create({ name, email, password: hash, phone, role: 'customer' });
  res.status(201).json({ success: true, message: 'Registered successfully', customer: publicCustomer(customer) });
};

// POST /auth/login - verifies password, issues JWT { id, role } valid for 1h
exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }
  const customer = await Customer.findOne({ email: email.toLowerCase().trim() }).select('+password');
  const ok = customer && (await bcrypt.compare(password, customer.password));
  if (!ok) return res.status(401).json({ success: false, message: 'Invalid email or password' });

  const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, customer: publicCustomer(customer) });
};
