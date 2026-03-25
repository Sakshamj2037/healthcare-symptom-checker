console.log("RUNNING");
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MapPin, Navigation, Star, Activity } from 'lucide-react';

const HospitalFinder = () => {
    const location = useLocation();
    const [condition, setCondition] = useState(location.state?.condition || '');
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [userLocation, setUserLocation] = useState(null);

    const fetchHospitals = async (lat, lng) => {
        setLoading(true);
        setError('');
        try {
            const queryUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/hospitals/nearby?lat=${lat}&lng=${lng}${condition ? `&condition=${encodeURIComponent(condition)}` : ''}`;
            const response = await fetch(queryUrl);
            const data = await response.json();
            if (data.success) {
                setHospitals(data.data);
            } else {
                setError(data.message || 'Failed to fetch hospitals');
            }
        } catch (err) {
            setError('Error connecting to the server.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleLocateMe = () => {
        setLoading(true);
        setError('');
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser.');
            setLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setUserLocation({ lat: latitude, lng: longitude });
                fetchHospitals(latitude, longitude);
            },
            (err) => {
                console.warn('Geolocation error:', err);
                setError('Unable to access your location. Please ensure location permissions are granted.');
                setLoading(false);
            }
        );
    };

    const openGoogleMaps = (hospital) => {
        let destination;
        if (hospital.location && hospital.location.lat && hospital.location.lng) {
            destination = `${hospital.location.lat},${hospital.location.lng}`;
        } else {
            // Fallback to name/address if strict coordinates don't exist
            destination = encodeURIComponent(`${hospital.name} ${hospital.address}`);
        }

        let originParam = '';
        if (userLocation) {
            originParam = `&origin=${userLocation.lat},${userLocation.lng}`;
        }

        window.open(`https://www.google.com/maps/dir/?api=1&destination=${destination}${originParam}`, '_blank');
    };
    console.log("Hospitals:", hospitals);
    return (
        <div className="animate-fade-in">
            <h1 className="page-title">Nearby Healthcare Facilities</h1>

            <div className="card mb-4" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <p className="text-secondary">Find hospitals, clinics, and pharmacies near your current location.</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
                    <input
                        type="text"
                        value={condition}
                        onChange={(e) => setCondition(e.target.value)}
                        placeholder="Condition or Specialty (e.g. Cardiology, Toothache)"
                        style={{
                            padding: '0.8rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border-color)',
                            background: 'rgba(15, 23, 42, 0.5)',
                            color: 'white',
                            width: '100%',
                            fontSize: '0.95rem'
                        }}
                    />
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <button
                            className="btn"
                            onClick={handleLocateMe}
                            disabled={loading}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, justifyContent: 'center' }}
                        >
                            <MapPin size={18} />
                            {loading ? 'Locating...' : 'Search Near My Location'}
                        </button>
                    </div>
                </div>

                {error && <p style={{ color: '#EF4444', fontSize: '0.9rem', margin: 0 }}>{error}</p>}
            </div>

            {loading && !error && hospitals.length === 0 && (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                    <Activity size={40} className="text-secondary" style={{ animation: 'spin 2s linear infinite', margin: '0 auto' }} />
                    <p className="text-secondary mt-2">Searching for nearby facilities...</p>
                </div>
            )}
            {true && (
                <div className="grid">
                    {hospitals.map((hospital) => (
                        <div key={hospital.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h3 style={{ margin: 0, paddingRight: '1rem' }}>{hospital.name}</h3>
                                {hospital.distance && (
                                    <span style={{ background: 'var(--primary-color)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                                        {hospital.distance}
                                    </span>
                                )}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <p className="text-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', margin: 0, fontSize: '0.9rem' }}>
                                    <Star size={16} color="#F59E0B" /> {hospital.rating} Rating
                                </p>
                                {hospital.isOpen !== null && hospital.isOpen !== undefined && (
                                    <span style={{
                                        fontSize: '0.8rem',
                                        padding: '0.2rem 0.6rem',
                                        borderRadius: '12px',
                                        background: hospital.isOpen ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                        color: hospital.isOpen ? '#10B981' : '#EF4444'
                                    }}>
                                        {hospital.isOpen ? 'OPEN NOW' : 'CLOSED'}
                                    </span>
                                )}
                            </div>

                            <p className="text-secondary" style={{ margin: 0, fontSize: '0.9rem' }}>
                                {hospital.address}
                            </p>

                            {hospital.recommendedFor && (
                                <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '0.75rem', borderRadius: '8px', marginTop: '0.5rem' }}>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#10B981' }}>
                                        <strong>Best For:</strong> {hospital.specialty}
                                    </p>
                                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        {hospital.recommendedFor}
                                    </p>
                                </div>
                            )}

                            <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
                                <button
                                    className="btn"
                                    onClick={() => openGoogleMaps(hospital)}
                                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                                >
                                    <Navigation size={18} /> Navigate
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!loading && hospitals.length === 0 && !error && userLocation && (
                <p className="text-secondary" style={{ textAlign: 'center', padding: '2rem' }}>No hospitals found in this area.</p>
            )}
        </div>
    );
};

export default HospitalFinder;
