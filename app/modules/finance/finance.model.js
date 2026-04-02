const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const FinanceSchema = new Schema({
    amount: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        required: true,
        enum: ['income', 'expense']
    },
    category: {
        type: String,
        enum: ['salary', 'investment', 'food', 'transportation', 'entertainment', 'other']
    },
    date: {
        type: Date,
        default: Date.now
    },
    notes: {
        type: String
    },
    deletedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

const FinanceModel = mongoose.model('Finance', FinanceSchema);

module.exports = FinanceModel;