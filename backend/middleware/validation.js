const Joi = require('joi');

const schemas = {
  signup: Joi.object({
    name: Joi.string().min(10).max(60).required(),  // Changed from min(20) to min(10)
    email: Joi.string().email().required(),
    password: Joi.string()
      .min(8)
      .max(16)
      .pattern(/^(?=.*[A-Z])(?=.*[!@#$%^&*])/)
      .required()
      .messages({
        'string.pattern.base': 'Password must contain at least one uppercase letter and one special character'
      }),
    address: Joi.string().max(400).optional(),
    role: Joi.string().valid('user', 'owner', 'admin').default('user')
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  store: Joi.object({
    name: Joi.string().min(10).max(60).required(),  // Changed from min(20) to min(10)
    email: Joi.string().email().required(),
    address: Joi.string().max(400).optional(),
    owner_id: Joi.number().optional()
  }),

  rating: Joi.object({
    store_id: Joi.number().required(),
    rating: Joi.number().min(1).max(5).required()
  })
};

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schemas[schema].validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    next();
  };
};

module.exports = { validate };
