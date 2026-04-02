const paginate = async (model, query, pagination) => {
    const page = parseInt(pagination.page) || 1;
    const pageSize = parseInt(pagination.pageSize) || 10;
    const skip = (page - 1) * pageSize;

    try {
        const total = await model.countDocuments(query);
        const results = await model.find(query).skip(skip).limit(pageSize);
        return({
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
            results
        });
    } catch (error) {
        throw new Error('Error fetching data');
    }
};

module.exports = paginate;