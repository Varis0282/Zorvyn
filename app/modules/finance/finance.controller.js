const FinanceModel = require('./finance.model');
const Paginate = require('../../utils/table');

const finance = {
    // /api/finance/create
    createFinance: async (req, res) => {
        try {
            const { amount, type, category, date, notes } = req.body;
            const newFinance = new FinanceModel({ amount, type, category, date, notes });
            await newFinance.save();
            res.status(201).json({ data: newFinance, message: 'Finance record created successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error creating finance record', error });
        }
    },
    // /api/finance
    getFinances: async (req, res) => {
        try {
            const query = { deletedAt: null };
            const pagination = {};
            if (req.query) {
                const filters = req.query;
                if (filters.type) {
                    query.type = filters.type;
                }
                if (filters.category) {
                    query.category = filters.category;
                }
                if (filters.startDate && filters.endDate) {
                    query.date = { $gte: new Date(filters.startDate), $lte: new Date(filters.endDate) };
                }
                if (filters.minAmount && filters.maxAmount) {
                    query.amount = { $gte: parseFloat(filters.minAmount), $lte: parseFloat(filters.maxAmount) };
                }
                if (filters.search) {
                    query.notes = { $regex: filters.search, $options: 'i' };
                }
                if (filters.pageSize) {
                    pagination.pageSize = parseInt(filters.pageSize);
                }
                if (filters.page) {
                    pagination.page = parseInt(filters.page);
                }
            }
            const finances = await Paginate(FinanceModel, query, pagination);
            res.status(200).json({ data: finances, message: 'Finance records fetched successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error fetching finance records', error });
        }
    },
    // /api/finance/:id
    getFinanceById: async (req, res) => {
        try {
            const finance = await FinanceModel.findOne({ _id: req.params.id, deletedAt: null });
            if (!finance) {
                return res.status(404).json({ message: 'Finance record not found' });
            }
            res.status(200).json({ data: finance, message: 'Finance record fetched successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error fetching finance record', error });
        }
    },
    // /api/finance/:id
    updateFinance: async (req, res) => {
        try {
            const { amount, type, category, date, notes } = req.body;
            const updatedFinance = await FinanceModel.findOneAndUpdate(
                { _id: req.params.id, deletedAt: null },
                { amount, type, category, date, notes },
                { returnDocument: 'after' }
            );
            if (!updatedFinance) {
                return res.status(404).json({ message: 'Finance record not found' });
            }
            res.status(200).json({ data: updatedFinance, message: 'Finance record updated successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error updating finance record', error });
        }
    },
    // /api/finance/:id (Soft Delete)
    deleteFinance: async (req, res) => {
        try {
            const deletedFinance = await FinanceModel.findOneAndUpdate(
                { _id: req.params.id, deletedAt: null },
                { deletedAt: new Date() },
                { returnDocument: 'after' }
            );
            if (!deletedFinance) {
                return res.status(404).json({ message: 'Finance record not found' });
            }
            res.status(200).json({ message: 'Finance record deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error deleting finance record', error });
        }
    },
    // /api/finance/:id/recover
    recoverDeletedFinance: async (req, res) => {
        try {
            const recoveredFinance = await FinanceModel.findOneAndUpdate(
                { _id: req.params.id, deletedAt: { $ne: null } },
                { deletedAt: null },
                { returnDocument: 'after' }
            );
            if (!recoveredFinance) {
                return res.status(404).json({ message: 'Deleted finance record not found' });
            }
            res.status(200).json({ data: recoveredFinance, message: 'Finance record recovered successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error recovering finance record', error });
        }
    },
    // /api/finance/summary
    getSummary: async (req, res) => {
        try {
            // Get Summary
            const summary = await FinanceModel.aggregate([
                { $match: { deletedAt: null } },
                {
                    $group: {
                        _id: {
                            category: '$category',
                            type: '$type'
                        },
                        total: { $sum: '$amount' }
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalExpense: { $sum: { $cond: [{ $eq: ['$_id.type', 'expense'] }, '$total', 0] } },
                        totalIncome: { $sum: { $cond: [{ $eq: ['$_id.type', 'income'] }, '$total', 0] } },
                        categories: { $push: { category: '$_id.category', type: '$_id.type', total: '$total' } }
                    }
                },
                {
                    $project: {
                        totalIncome: 1,
                        totalExpense: 1,

                        categories: 1,

                        topExpenseCategories: {
                            $slice: [
                                {
                                    $sortArray: {
                                        input: {
                                            $filter: {
                                                input: "$categories",
                                                as: "cat",
                                                cond: { $eq: ["$$cat.type", "expense"] }
                                            }
                                        },
                                        sortBy: { total: -1 }
                                    }
                                },
                                3
                            ]
                        }
                    }
                },
            ]);

            // I'm using this to get the 5 most recent transactions, There is an alternate way to do this by using $facet, but I wanted to keep it simple and straightforward.
            // Also I'm not aware of using $facet in mongoose, so I decided to do it in two separate queries, instead of using AI to generate a complex aggregation pipeline with $facet, which I might not be able to understand and explain in the interview.
            const recent = await FinanceModel.find({ deletedAt: null })
                .sort({ date: -1 })
                .limit(5)
                .select('amount category type date');


            // Get Monthly Trends: Last 6 Months
            const monthlyTrends = await FinanceModel.aggregate([
                { $match: { deletedAt: null } },
                {
                    $group: {
                        _id: {
                            month: { $month: '$date' },
                            year: { $year: '$date' },
                            type: '$type'
                        },
                        total: { $sum: '$amount' }
                    }
                },
                {
                    $group: {
                        _id: {
                            month: '$_id.month',
                            year: '$_id.year'
                        },
                        totalExpense: { $sum: { $cond: [{ $eq: ['$_id.type', 'expense'] }, '$total', 0] } },
                        totalIncome: { $sum: { $cond: [{ $eq: ['$_id.type', 'income'] }, '$total', 0] } },
                    }
                },
                {
                    $sort: {
                        '_id.year': -1,
                        '_id.month': -1
                    }
                },
                {
                    $project: {
                        _id: 0,
                        month: {
                            $concat: [
                                { $toString: "$_id.year" },
                                "-",
                                { $toString: "$_id.month" }
                            ]
                        },
                        totalIncome: 1,
                        totalExpense: 1
                    }
                },
                {
                    $limit: 6
                }
            ]);


            // Get Weekly Trends: Last 4 Weeks
            const weeklyTrends = await FinanceModel.aggregate([
                { $match: { deletedAt: null } },
                {
                    $group: {
                        _id: {
                            year: { $isoWeekYear: "$date" },
                            week: { $isoWeek: "$date" },
                            type: '$type'
                        },
                        total: { $sum: '$amount' }
                    }
                },
                {
                    $group: {
                        _id: {
                            year: '$_id.year',
                            week: '$_id.week',
                        },
                        totalExpense: { $sum: { $cond: [{ $eq: ['$_id.type', 'expense'] }, '$total', 0] } },
                        totalIncome: { $sum: { $cond: [{ $eq: ['$_id.type', 'income'] }, '$total', 0] } }
                    }
                },
                {
                    $sort: {
                        '_id.year': -1,
                        '_id.week': -1
                    }
                },
                {
                    $project: {
                        _id: 0,
                        week: {
                            $concat: [
                                { $toString: "$_id.year" },
                                "-W",
                                { $toString: "$_id.week" }
                            ],
                        },
                        totalIncome: 1,
                        totalExpense: 1
                    }
                },
                {
                    $limit: 4
                }
            ]);


            const result = summary[0] || { totalExpense: 0, totalIncome: 0, categories: [] };

            // Calculate Net Balance
            const netBalance = result.totalIncome - result.totalExpense;


            result.netBalance = netBalance;
            result.recent = recent;
            result.monthlyTrends = monthlyTrends;
            result.weeklyTrends = weeklyTrends;

            delete result._id;
            res.status(200).json({ data: result, message: 'Finance summary fetched successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error fetching finance summary', error });
        }
    }
}

module.exports = finance;