const UserModel = require('../modules/user/user.model');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

const authMiddleware = async (req, res, next) => {
    try {
        const header = req.headers['authorization'];
        if (!header) return res.status(401).json({ message: 'Unauthorized' });
        if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });

        const token = header.split(' ')[1];
        const verify = jwt.verify(token, JWT_SECRET);
        if (!verify) return res.status(401).json({ message: 'Unauthorized' });

        const user = await UserModel.findById(verify._id);
        if (!user) return res.status(401).json({ message: 'Unauthorized' });

        req.user = user;
        next();
    } catch (err) {
        return res.status(500).json({ message: 'Internal Server Error' });
    }
}

module.exports = authMiddleware;