const UserModel = require('./user.model');
const Paginate = require('../../utils/table');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const JWT_SECRET = process.env.JWT_SECRET;

const user = {
    // /api/users/register
    register: async (req, res) => {
        try {
            const { name, email, password, role } = req.body;

            const existingUser = await UserModel.findOne({ email });
            if (existingUser) return res.status(400).json({ message: 'User already exists' });

            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = new UserModel({ name, email, password: hashedPassword, role });
            await newUser.save();

            newUser.password = undefined; // Hide password in response

            return res.status(201).json({ data: newUser, message: 'User registered successfully' });
        } catch (err) {
            return res.status(500).json({ message: 'Internal Server Error' });
        }
    },
    // /api/users/login
    login: async (req, res) => {
        try {
            const { email, password } = req.body;

            const user = await UserModel.findOne({ email });
            if (!user) return res.status(400).json({ message: 'Invalid email or password' });

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) return res.status(400).json({ message: 'Invalid email or password' });

            const token = jwt.sign({ _id: user._id }, JWT_SECRET, { expiresIn: '1h' });
            user.password = undefined; // Hide password in response
            return res.status(200).json({ data: { token, user }, message: 'Login successful' });
        } catch (err) {
            return res.status(500).json({ message: 'Internal Server Error' });
        }
    },
    // /api/users/profile
    getProfile: async (req, res) => {
        try {
            const user = req.user;
            user.password = undefined; // Hide password in response
            return res.status(200).json({ data: user, message: 'Profile fetched successfully' });
        } catch (err) {
            return res.status(500).json({ message: 'Internal Server Error' });
        }
    },
    // /api/users/profile (PUT)
    updateProfile: async (req, res) => {
        try {
            const user = req.user;
            const { name, email, password, status, role } = req.body;

            if (name) user.name = name;
            if (email) user.email = email;
            if (password) user.password = await bcrypt.hash(password, 10);
            if (status) user.status = status;
            if (role) user.role = role;

            await user.save();
            user.password = undefined; // Hide password in response
            return res.status(200).json({ data: user, message: 'Profile updated successfully' });
        } catch (err) {
            return res.status(500).json({ message: 'Internal Server Error' });
        }
    },
    // /api/users/:id
    getUserById: async (req, res) => {
        try {
            const userId = req.params.id;
            const user = await UserModel.findOne({ _id: userId, deletedAt: null });
            if (!user) return res.status(404).json({ message: 'User not found' });
            user.password = undefined; // Hide password in response
            return res.status(200).json({ data: user, message: 'User fetched successfully' });
        } catch (err) {
            return res.status(500).json({ message: 'Internal Server Error' });
        }
    },
    // /api/users
    getAllUsers: async (req, res) => {
        try {
            if (req.user.role !== 'admin') {
                return res.status(403).json({ message: 'Access denied' });
            }
            const query = { deletedAt: null };
            const pagination = {};
            if (req.query) {
                const filters = req.query;
                if (filters.role) {
                    query.role = filters.role;
                }
                if (filters.status) {
                    query.status = filters.status;
                }
                if (filters.search) {
                    query.name = { $regex: filters.search, $options: 'i' };
                }
                if (filters.pageSize) {
                    pagination.pageSize = parseInt(filters.pageSize);
                }
                if (filters.page) {
                    pagination.page = parseInt(filters.page);
                }
            }
            const users = await Paginate(UserModel, query, pagination);
            return res.status(200).json({ data: users, message: 'Users fetched successfully' });
        } catch (err) {
            return res.status(500).json({ message: 'Internal Server Error' });
        }
    },
    // /api/users/:id (DELETE) - Soft Delete
    deleteUser: async (req, res) => {
        try {
            const userRole = req.user.role;
            if (userRole !== 'admin') {
                return res.status(403).json({ message: 'Access denied' });
            }
            const userId = req.body._id;
            const deletedUser = await UserModel.findOneAndUpdate(
                { _id: userId, deletedAt: null },
                { deletedAt: new Date() },
                { returnDocument: 'after' }
            );
            if (!deletedUser) return res.status(404).json({ message: 'User not found' });
            return res.status(200).json({ message: 'User deleted successfully' });
        } catch (err) {
            return res.status(500).json({ message: 'Internal Server Error' });
        }
    },
    // /api/users/:id/recover - Recover Deleted User
    recoverDeletedUser: async (req, res) => {
        try {
            const userRole = req.user.role;
            if (userRole !== 'admin') {
                return res.status(403).json({ message: 'Access denied' });
            }
            const userId = req.params.id;
            const recoveredUser = await UserModel.findOneAndUpdate(
                { _id: userId, deletedAt: { $ne: null } },
                { deletedAt: null },
                { returnDocument: 'after' }
            );
            if (!recoveredUser) return res.status(404).json({ message: 'Deleted user not found' });
            recoveredUser.password = undefined; // Hide password in response
            return res.status(200).json({ data: recoveredUser, message: 'User recovered successfully' });
        } catch (err) {
            return res.status(500).json({ message: 'Internal Server Error' });
        }
    }
}

module.exports = user;