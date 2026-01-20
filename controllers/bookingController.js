const Booking = require('../models/Booking');
const Lesson = require('../models/Lesson');
const TutorProfile = require('../models/TutorProfile');
const { isSlotAvailable } = require('../utils/availabilityHelper');
const Review = require('../models/Review');

const MAX_STUDENTS = 25;

// @route   POST /api/bookings
const bookLesson = async (req, res) => {
  try {
    const { lessonId } = req.body;

    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    if (lesson.tutor.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot book your own lesson' });
    }

    const existingBooking = await Booking.findOne({
      lesson: lessonId,
      student: req.user._id,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'You have already booked this lesson' });
    }

    const bookingCount = await Booking.countDocuments({
      lesson: lessonId,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (bookingCount >= MAX_STUDENTS) {
      return res.status(400).json({ message: 'Lesson is fully booked' });
    }

    const tutorProfile = await TutorProfile.findOne({ user: lesson.tutor });
    if (!tutorProfile) {
      return res.status(404).json({ message: 'Tutor profile not found' });
    }else{
    //   const available = isSlotAvailable(
    //     tutorProfile.availability,
    //     lesson.scheduledAt
    //   );

    //   if (!available) {
    //     return res.status(400).json({
    //       message: 'Tutor is not available at the selected time'
    //     });
    //   }
    }

    // Create booking
    const booking = await Booking.create({
      student: req.user._id,
      tutor: lesson.tutor,
      lesson: lessonId,
      status: 'pending',
      tutorNotification: 'new_booking'
    });

    await Lesson.findByIdAndUpdate(lessonId, {
      status: 'scheduled',
      student: req.user._id // Link the student to the lesson
    });

    res.status(201).json({
      message: 'Booking successful',
      booking
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// @route   PUT /api/bookings/:id/cancel
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const isStudent = booking.student.toString() === req.user._id.toString();
    const isTutor = booking.tutor.toString() === req.user._id.toString();

    if (!isStudent && !isTutor) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    booking.status = 'cancelled';
    await booking.save();

    if (isStudent) {

      booking.tutorNotification = 'cancelled_by_student';

      await booking.save();
      await Lesson.findByIdAndUpdate(booking.lesson, { 
        status: 'available',
        $unset: { student: "" }
      });
      res.json({ message: 'Booking cancelled. Lesson is now available again.', booking });
      
    } else if (isTutor) {
      await Lesson.findByIdAndUpdate(booking.lesson, { 
        status: 'cancelled'
      });
      res.json({ message: 'Lesson cancelled by tutor and removed from marketplace.', booking });
    }

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/bookings/my
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ 
      student: req.user._id,
      status: { $ne: 'cancelled' }
    })
    .populate({
      path: 'lesson',
      populate: { path: 'tutor', select: 'name email' }
    })
    .lean();

    const enrichedBookings = await Promise.all(bookings.map(async (b) => {
      // 1. Attach Tutor Availability (Your existing logic)
      if (b.lesson && b.lesson.tutor) {
        const profile = await TutorProfile.findOne({ user: b.lesson.tutor._id }).select('availability');
        b.lesson.tutor.availability = profile ? profile.availability : [];
        
        // 2. NEW: Check if a review exists for THIS student and THIS lesson
        const reviewExists = await Review.findOne({
          student: req.user._id,
          lesson: b.lesson._id
        });
        
        // Attach the flag to the booking object
        b.isReviewed = !!reviewExists; 
      }
      return b;
    }));

    res.json(enrichedBookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const requestReschedule = async (req, res) => {
  try {
    const { id } = req.params; // Booking ID
    const { newDate } = req.body;

    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = "reschedule_requested";
    booking.proposedDate = newDate;
    await booking.save();

    // Update Lesson so Tutor sees it in their list
    await Lesson.findByIdAndUpdate(booking.lesson, { 
      status: 'reschedule_requested',
      proposedDate: newDate 
    });

    res.status(200).json({ message: "Request sent to instructor", booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const withdrawReschedule = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (booking.status !== 'reschedule_requested') {
      return res.status(400).json({ message: "No active reschedule request to withdraw" });
    }

    booking.status = 'confirmed'; 
    booking.proposedDate = null;
    await booking.save();

    await Lesson.findByIdAndUpdate(booking.lesson, { 
      status: 'scheduled'
    });

    res.json({ message: "Reschedule request withdrawn", booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   PUT /api/bookings/:id/reschedule-response
const handleRescheduleResponse = async (req, res) => {
  try {
    const { id } = req.params; 
    const { action } = req.body; 
    
    const booking = await Booking.findById(id).populate('lesson');
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (action === 'accept') {
      await Lesson.findByIdAndUpdate(booking.lesson._id, {
        scheduledAt: booking.proposedDate,
        status: 'scheduled'
      });

      booking.status = 'confirmed';
      booking.rescheduleStatus = 'accepted';
      await booking.save();
      
      res.json({ message: "Schedule updated successfully" });

    } else {
      await Lesson.findByIdAndUpdate(booking.lesson._id, {
        status: 'scheduled'
      });

      booking.status = 'confirmed';
      booking.rescheduleStatus = 'declined';
      await booking.save();

      res.json({ message: "Declined" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const acknowledgeReschedule = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    booking.rescheduleStatus = null; 
    booking.proposedDate = null; 
    await booking.save();
    res.json({ message: "Acknowledged" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/bookings/tutor-notifications
const getTutorNotifications = async (req, res) => {
  try {
    const notifications = await Booking.find({
      tutor: req.user._id,
      tutorNotification: { $ne: null }
    })
    .populate('student', 'name')
    .populate('lesson', 'title');
    
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   PUT /api/bookings/:id/clear-notification
const clearTutorNotification = async (req, res) => {
  try {
    await Booking.findByIdAndUpdate(req.params.id, { tutorNotification: null });
    res.json({ message: "Notification cleared" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


module.exports = { bookLesson, cancelBooking, getMyBookings, requestReschedule, withdrawReschedule, handleRescheduleResponse, acknowledgeReschedule, getTutorNotifications, clearTutorNotification };