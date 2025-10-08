const errorHandler = (err, req, res, next) => {
    // log the error for the dev
    console.error(err.stack);

    // Default error status and message
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message || 'Internal server error';

    // Mongoose bad ObjectId
    if (err.name === 'castError' && err.kind === 'ObjectId') {
        statusCode = 404;
        message='Resource not found';
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        statusCode = 400;
        // get all the validation error messages
        const messages = Object.values(err.errors).map(val => val.message);
        message = `Invalid input data: ${messages.join(', ')}`;
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        statusCode = 400;
        const field = Object.keys(err.keyValue)[0];
        message = `Duplicate field value entered for '${field}', please use another value`;
    }

    res.status(statusCode).json({
        success: false, 
        error: message
    });
};

module.exports = errorHandler;