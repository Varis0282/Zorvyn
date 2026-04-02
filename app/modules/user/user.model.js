const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['viewer', 'analyst', 'admin'],
        default: 'viewer'
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    },
    deletedAt: {
        type: Date,
        default: null
    }
}, { timeStamps: true });

const UserModel = mongoose.model('User', UserSchema);

module.exports = UserModel;