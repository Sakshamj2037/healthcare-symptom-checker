import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, PlusCircle, Trash2, Clock, CalendarDays, Activity } from 'lucide-react';

const MedicationReminder = () => {
    const location = useLocation();
    const prefill = location.state?.prefill;

    const [reminders, setReminders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Form State
    const [showAddForm, setShowAddForm] = useState(!!prefill);
    const [medicineName, setMedicineName] = useState(prefill?.medicineName || '');
    const [dosage, setDosage] = useState(prefill?.dosages?.length > 0 ? prefill.dosages.join(', ') : '');
    const [timings, setTimings] = useState(prefill?.timings?.length > 0 ? prefill.timings.join(', ') : '');
    const [frequency, setFrequency] = useState('Daily');
    const [addLoading, setAddLoading] = useState(false);

    // Fetch Reminders on Load
    useEffect(() => {
        fetchReminders();
    }, []);

    const fetchReminders = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reminders/list`);
            const data = await res.json();
            if (data.success) {
                setReminders(data.data);
            } else {
                setError(data.message || 'Failed to fetch reminders');
            }
        } catch (err) {
            setError('Network error connecting to Reminders API.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddReminder = async (e) => {
        e.preventDefault();
        if (!medicineName || !dosage || !timings) {
            setError('Please fill in all required fields.');
            return;
        }

        setAddLoading(true);
        setError('');

        // Parse comma-separated timings string into array
        const timingsArray = timings.split(',').map(t => t.trim()).filter(t => t);

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reminders/add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    medicineName,
                    dosage,
                    timings: timingsArray,
                    frequency
                })
            });

            const data = await res.json();

            if (data.success) {
                // Reset form
                setMedicineName('');
                setDosage('');
                setTimings('');
                setFrequency('Daily');
                setShowAddForm(false);
                // Refresh list
                fetchReminders();
            } else {
                setError(data.message || 'Error adding reminder');
            }
        } catch (err) {
            setError('Failed to save reminder.');
            console.error(err);
        } finally {
            setAddLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this reminder?')) return;

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reminders/${id}`, {
                method: 'DELETE'
            });
            const data = await res.json();

            if (data.success) {
                // Remove from UI immediately
                setReminders(reminders.filter(r => r._id !== id));
            } else {
                alert(data.message || 'Failed to delete reminder');
            }
        } catch (err) {
            console.error('Delete error:', err);
            alert('Network error while deleting.');
        }
    };

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h1 className="page-title" style={{ margin: 0 }}>Medication Reminders</h1>
                <button
                    className="btn"
                    onClick={() => setShowAddForm(!showAddForm)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: showAddForm ? 'transparent' : 'var(--primary-color)', border: showAddForm ? '1px solid var(--border-color)' : 'none' }}
                >
                    {showAddForm ? 'Cancel' : <><PlusCircle size={18} /> Add Medication</>}
                </button>
            </div>

            {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '8px', color: '#EF4444', marginBottom: '2rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}

            {/* Add Reminder Form */}
            {showAddForm && (
                <div className="card animate-fade-in" style={{ marginBottom: '2rem', borderTop: '4px solid var(--primary-color)' }}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <CalendarDays size={20} color="var(--primary-color)" /> Create New Schedule
                    </h3>
                    <form onSubmit={handleAddReminder} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label className="text-secondary" style={{ fontSize: '0.9rem' }}>Medicine Name *</label>
                            <input
                                type="text"
                                value={medicineName}
                                onChange={(e) => setMedicineName(e.target.value)}
                                placeholder="e.g. Amoxicillin"
                                style={{ padding: '0.75rem', borderRadius: '8px', background: 'rgba(15,23,42,0.5)', color: 'white', border: '1px solid var(--border-color)' }}
                                required
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label className="text-secondary" style={{ fontSize: '0.9rem' }}>Dosage *</label>
                            <input
                                type="text"
                                value={dosage}
                                onChange={(e) => setDosage(e.target.value)}
                                placeholder="e.g. 500mg or 2 pills"
                                style={{ padding: '0.75rem', borderRadius: '8px', background: 'rgba(15,23,42,0.5)', color: 'white', border: '1px solid var(--border-color)' }}
                                required
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label className="text-secondary" style={{ fontSize: '0.9rem' }}>Timings (comma separated) *</label>
                            <input
                                type="text"
                                value={timings}
                                onChange={(e) => setTimings(e.target.value)}
                                placeholder="08:00 AM, 08:00 PM"
                                style={{ padding: '0.75rem', borderRadius: '8px', background: 'rgba(15,23,42,0.5)', color: 'white', border: '1px solid var(--border-color)' }}
                                required
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label className="text-secondary" style={{ fontSize: '0.9rem' }}>Frequency</label>
                            <select
                                value={frequency}
                                onChange={(e) => setFrequency(e.target.value)}
                                style={{ padding: '0.75rem', borderRadius: '8px', background: 'rgba(15,23,42,0.5)', color: 'white', border: '1px solid var(--border-color)' }}
                            >
                                <option value="Daily">Daily</option>
                                <option value="Weekly">Weekly</option>
                                <option value="As Needed">As Needed</option>
                            </select>
                        </div>

                        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                            <button className="btn" type="submit" disabled={addLoading} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                {addLoading ? <Activity size={18} className="animate-spin" /> : <PlusCircle size={18} />}
                                Save Reminder
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Reminders List */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                    <Activity size={40} className="text-secondary" style={{ animation: 'spin 2s linear infinite', margin: '0 auto' }} />
                    <p className="text-secondary mt-2">Loading schedules...</p>
                </div>
            ) : reminders.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                    <Bell size={48} color="var(--text-secondary)" style={{ margin: '0 auto 1rem auto', opacity: 0.5 }} />
                    <h3>No Reminders Set</h3>
                    <p className="text-secondary mt-2">Upload a prescription to auto-extract schedules, or add medications manually.</p>
                </div>
            ) : (
                <div className="grid">
                    {reminders.map((reminder) => (
                        <div key={reminder._id} className="card" style={{ borderLeft: '4px solid var(--accent-color)', display: 'flex', flexDirection: 'column' }}>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h3 style={{ margin: 0 }}>{reminder.medicineName}</h3>
                                    <span style={{
                                        display: 'inline-block',
                                        background: 'rgba(255,255,255,0.1)',
                                        color: 'var(--text-secondary)',
                                        padding: '0.2rem 0.6rem',
                                        borderRadius: '4px',
                                        fontSize: '0.8rem',
                                        marginTop: '0.5rem'
                                    }}>
                                        {reminder.dosage} • {reminder.frequency}
                                    </span>
                                </div>

                                <button
                                    onClick={() => handleDelete(reminder._id)}
                                    style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '0.5rem', borderRadius: '4px', transition: 'all 0.2s ease' }}
                                    onMouseEnter={(e) => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'transparent'; }}
                                    title="Delete Reminder"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                                {reminder.timings.map((time, idx) => (
                                    <span key={idx} style={{
                                        background: 'rgba(16, 185, 129, 0.15)',
                                        color: 'var(--accent-color)',
                                        padding: '0.4rem 0.8rem',
                                        borderRadius: '20px',
                                        fontSize: '0.85rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.4rem',
                                        fontWeight: 500
                                    }}>
                                        <Clock size={14} /> {time}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MedicationReminder;
