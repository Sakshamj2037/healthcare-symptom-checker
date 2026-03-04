import { useState, useEffect } from 'react';
import { Video, Calendar, Star, Activity, CheckCircle, ExternalLink, User } from 'lucide-react';

const Teleconsultation = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Booking State
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [appointmentDetails, setAppointmentDetails] = useState(null);

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/tele/doctors`);
            const data = await res.json();

            if (data.success) {
                setDoctors(data.data);
            } else {
                setError(data.message || 'Failed to fetch doctors list.');
            }
        } catch (err) {
            setError('Network error connecting to Teleconsultation APIs.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleBookAppointment = async (doctorId) => {
        try {
            setBookingLoading(true);
            setError('');

            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/tele/book`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ doctorId })
            });

            const data = await res.json();

            if (data.success) {
                setAppointmentDetails(data.data);
            } else {
                setError(data.message || 'Failed to book appointment.');
            }
        } catch (err) {
            setError('Network error while booking appointment.');
            console.error(err);
        } finally {
            setBookingLoading(false);
        }
    };

    const resetBooking = () => {
        setAppointmentDetails(null);
        setSelectedDoctor(null);
    };

    return (
        <div className="animate-fade-in">
            <h1 className="page-title">Virtual Clinics & Teleconsultation</h1>
            <p className="text-secondary mb-4">Connect with verified healthcare professionals instantly via secure WebRTC video links.</p>

            {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '8px', color: '#EF4444', marginBottom: '2rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}

            {/* Success Booking State */}
            {appointmentDetails && (
                <div className="card animate-fade-in" style={{ border: '1px solid #10B981', background: 'rgba(16, 185, 129, 0.05)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '3rem 2rem' }}>
                    <CheckCircle size={64} color="#10B981" style={{ marginBottom: '1rem' }} />
                    <h2>Appointment Confirmed!</h2>
                    <p className="text-secondary">Your virtual session with <strong>{appointmentDetails.doctor.name}</strong> ({appointmentDetails.doctor.specialty}) is successfully booked.</p>

                    <div style={{ background: 'rgba(15,23,42,0.6)', padding: '1.5rem', borderRadius: '12px', marginTop: '2rem', width: '100%', maxWidth: '500px' }}>
                        <p style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Secure WebRTC Meeting Link</p>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                type="text"
                                readOnly
                                value={appointmentDetails.meetingUrl}
                                style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--border-color)' }}
                            />
                            <button
                                className="btn"
                                onClick={() => window.open(appointmentDetails.meetingUrl, '_blank')}
                                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#10B981', color: '#0F172A' }}
                            >
                                Join <ExternalLink size={16} />
                            </button>
                        </div>
                        <p style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            Room ID: {appointmentDetails.webrtcRoomId}
                        </p>
                    </div>

                    <button onClick={resetBooking} className="btn mt-4" style={{ background: 'transparent', border: '1px solid var(--border-color)' }}>
                        Book Another Session
                    </button>
                </div>
            )}

            {/* Doctor Selection State */}
            {!appointmentDetails && (
                <>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '4rem' }}>
                            <Activity size={48} className="text-secondary" style={{ animation: 'spin 2s linear infinite', margin: '0 auto' }} />
                            <p className="text-secondary mt-4">Loading active physicians...</p>
                        </div>
                    ) : doctors.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                            <User size={48} color="var(--text-secondary)" style={{ margin: '0 auto 1rem auto', opacity: 0.5 }} />
                            <h3>No Doctors Available</h3>
                            <p className="text-secondary mt-2">There are currently no physicians online for consultation.</p>
                        </div>
                    ) : (
                        <div className="grid">
                            {doctors.map(doctor => (
                                <div key={doctor._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderTop: doctor.available ? '4px solid #10B981' : '4px solid var(--text-secondary)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <img
                                            src={doctor.imageUrl}
                                            alt={doctor.name}
                                            style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }}
                                            onError={(e) => { e.target.src = 'https://via.placeholder.com/60?text=Doc' }}
                                        />
                                        <div>
                                            <h3 style={{ margin: 0 }}>{doctor.name}</h3>
                                            <p className="text-secondary" style={{ margin: 0, fontSize: '0.9rem' }}>{doctor.specialty}</p>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Experience</span>
                                            <span style={{ fontWeight: 600 }}>{doctor.experience}</span>
                                        </div>
                                        <div style={{ height: '30px', width: '1px', background: 'var(--border-color)' }}></div>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Rating</span>
                                            <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                                {doctor.rating} <Star size={14} color="#F59E0B" fill="#F59E0B" />
                                            </span>
                                        </div>
                                    </div>

                                    <div style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
                                        {doctor.available ? (
                                            <button
                                                className="btn"
                                                onClick={() => handleBookAppointment(doctor._id)}
                                                disabled={bookingLoading}
                                                style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', background: 'var(--primary-color)' }}
                                            >
                                                {bookingLoading && selectedDoctor === doctor._id ? (
                                                    <><Activity size={18} className="animate-spin" /> Processing...</>
                                                ) : (
                                                    <><Video size={18} /> Book Instant Consult</>
                                                )}
                                            </button>
                                        ) : (
                                            <button
                                                className="btn"
                                                disabled
                                                style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
                                            >
                                                <Calendar size={18} /> Currently Unavailable
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Teleconsultation;
