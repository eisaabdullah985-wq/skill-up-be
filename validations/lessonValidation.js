const Joi = require('joi');

const lessonCreateValidation = (data) => {
    const schema = Joi.object({
        title: Joi.string().min(5).max(100).required(),
        description: Joi.string().max(500),
        scheduledAt: Joi.date().greater('now').required(),
        duration: Joi.number().min(15).max(180).required(), // minutes
        price: Joi.number().min(0).required(),
        subjects: Joi.array().items(Joi.string())
    });
    return schema.validate(data);
};

module.exports = { lessonCreateValidation };