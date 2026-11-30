// Reusable validation middleware.
// Target can be 'body', 'query', or 'params' (defaults to 'body')
function validate(schema, target = 'body') {
  return function (req, res, next) {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      // Collect all field errors into an easy-to-read list
      const details = result.error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        details: details
      });
    }

    if (target === 'body') {
      req.body = result.data;
    } else {
      Object.keys(result.data).forEach(function (key) {
        req[target][key] = result.data[key];
      });
    }
    next();
  };
}

export { validate };
