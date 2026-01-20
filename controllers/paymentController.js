const crypto = require('crypto');
const razorpayInstance = require('../config/razorpay');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Lesson = require('../models/Lesson');
const { paymentVerifyValidation } = require('../validations/paymentValidation');

// POST /api/payments/create-order
const createOrder = async (req, res) => {
    try {
        const { bookingId } = req.body;

        if (!bookingId) {
            return res.status(400).json({ message: 'Booking ID is required' });
        }

        const booking = await Booking.findById(bookingId).populate('lesson');
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (booking.student.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Unauthorized payment attempt' });
        }

        const options = {
            amount: booking.lesson.price * 100,
            currency: "INR",
            receipt: `receipt_${bookingId}`,
        };

        const order = await razorpayInstance.orders.create(options);

        await Payment.create({
            student: req.user._id,
            tutor: booking.tutor,
            booking: bookingId,
            razorpayOrderId: order.id,
            amount: booking.lesson.price,
            status: 'created'
        });

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST /api/payments/verify
const verifyPayment = async (req, res) => {

    const { error } = paymentVerifyValidation(req.body);
    if (error) {
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    } = req.body;

    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
    if (!payment) {
        return res.status(404).json({ message: 'Payment record not found' });
    }

    if (payment.student.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Unauthorized payment verification' });
    }

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest('hex');

    if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({
            success: false,
            message: 'Invalid payment signature'
        });
    }

    payment.status = 'captured';
    payment.razorpayPaymentId = razorpay_payment_id;
    await payment.save();

    const booking = await Booking.findByIdAndUpdate(
        payment.booking,
        { status: 'confirmed' },
        { new: true }
    );

    await Lesson.findByIdAndUpdate(
        booking.lesson,
        { student: booking.student }
    );

    res.json({
        success: true,
        message: 'Payment verified successfully'
    });
};


const getTutorSummary = async (req, res) => {
    try {
        const payments = await Payment.find({ 
            tutor: req.user._id, 
            status: 'captured' 
        }).populate('booking');

        const validPayments = payments.filter(p => {
            return p.booking && 
                (p.booking.status === 'confirmed' || p.booking.status === 'completed' || p.booking.status === 'reschedule_requested');
        });

        const totalEarnings = validPayments.reduce((sum, p) => sum + p.amount, 0);

        res.json({
            success: true,
            total: totalEarnings,
            count: validPayments.length
        });
    } catch (error) {
        console.error("Revenue Calculation Error:", error);
        res.status(500).json({ message: "Error calculating revenue" });
    }
};

module.exports = { createOrder, verifyPayment, getTutorSummary };
