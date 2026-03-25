const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

// Helper to generate a dummy WebRTC meeting string
const generateRoomId = () => {
    return Math.random().toString(36).substring(2, 12);
};

// Fallback Mock Doctors if disconnected from MongoDB
const mockDoctors = [
    { _id: 'd1', name: 'Dr. SiddhantChakrovarty', specialty: 'General Practitioner', experience: '15 Years', rating: 4.8, available: true, imageUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=Siddhant' },
    { _id: 'd2', name: 'Dr. Sumit Kumar', specialty: 'Cardiologist', experience: '12 Years', rating: 4.9, available: true, imageUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=Sumit' },
    { _id: 'd3', name: 'Dr. Tejav Garg', specialty: 'Dermatologist', experience: '8 Years', rating: 4.6, available: false, imageUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=Tejav' },
    { _id: 'd4', name: 'Dr. Subhankar Saha', specialty: 'Pediatrician', experience: '20 Years', rating: 5.0, available: true, imageUrl: 'https://api.dicebear.com/7.x/notionists/svg?seed=Subhankar' }
];

// @desc    Get list of all doctors
// @route   GET /api/tele/doctors
const getDoctorsList = async (req, res) => {
    try {
        let doctors;

        // MongoDB Online
        if (mongoose.connection.readyState === 1) {
            doctors = await Doctor.find({});
            // If the database is empty but connected, seed it with defaults
            if (doctors.length === 0) {
                await Doctor.insertMany(mockDoctors.map(({ _id, ...rest }) => rest));
                doctors = await Doctor.find({});
            }
        } else {
            // Offline Mode Fallback
            doctors = mockDoctors;
        }

        res.status(200).json({
            success: true,
            data: doctors
        });
    } catch (error) {
        console.error('Error fetching doctors:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch doctor roster.' });
    }
};

// @desc    Book a teleconsultation & generate WebRTC meeting link
// @route   POST /api/tele/book
const bookConsultation = async (req, res) => {
    try {
        const { doctorId } = req.body;

        if (!doctorId) {
            return res.status(400).json({ success: false, message: 'A Doctor ID is required to book a session.' });
        }

        let doctorInfo;

        if (mongoose.connection.readyState === 1) {
            doctorInfo = await Doctor.findById(doctorId);
        } else {
            // Offline Mode
            doctorInfo = mockDoctors.find(d => d._id === doctorId);
        }

        if (!doctorInfo) {
            return res.status(404).json({ success: false, message: 'Doctor not found.' });
        }

        if (!doctorInfo.available) {
            return res.status(400).json({ success: false, message: 'Doctor is currently unavailable.' });
        }

        // Generate a secure pseudo-random WebRTC room URL
        // In a production app, this would tie into Twilio Video or a dedicated WebRTC signaling server
        const meetingRoomId = generateRoomId();
        const meetingUrl = `https://meet.jit.si/HealthcareApp_${meetingRoomId}`;
        // Note: Connecting to generic Jitsi Meet open-source instance for demonstration

        res.status(200).json({
            success: true,
            message: 'Appointment booked securely.',
            data: {
                appointmentId: 'apt_' + Date.now(),
                doctor: {
                    name: doctorInfo.name,
                    specialty: doctorInfo.specialty
                },
                scheduledTime: new Date(Date.now() + 3600000).toISOString(), // Dummy scheduled +1hr from now
                meetingUrl: meetingUrl,
                webrtcRoomId: meetingRoomId // Can be used directly within a generic frontend RTC client
            }
        });

    } catch (error) {
        console.error('Error booking consultation:', error);
        res.status(500).json({ success: false, message: 'Server error during booking protocol.' });
    }
};


module.exports = {
    getDoctorsList,
    bookConsultation
};
