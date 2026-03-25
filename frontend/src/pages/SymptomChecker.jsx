import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ShieldAlert, HeartPulse } from 'lucide-react';

const SymptomChecker = () => {
    const [symptoms, setSymptoms] = useState('');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleAnalyze = async () => {
        if (!symptoms.trim()) {
            setError('Please enter your symptoms before analyzing.');
            return;
        }

        setLoading(true);
        setError('');
        setResults(null);

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/symptoms/analyze`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ symptoms }),
            });

            const data = await res.json();

            // Interpret backend output format correctly
            if (data.conditions) {
                const conditionsArray = Array.isArray(data.conditions) ? data.conditions : [data.conditions];
                const precautionsArray = Array.isArray(data.precautions) ? data.precautions : (data.precautions ? [data.precautions] : []);
                const redFlagsArray = Array.isArray(data.redFlags) ? data.redFlags : (data.redFlags ? [data.redFlags] : []);
                
                setResults({
                    possibleConditions: conditionsArray.map(cond => ({
                        name: typeof cond === 'string' ? cond : (cond.name || "Unknown Condition"),
                        severity: (typeof cond !== 'string' && cond.severity) ? cond.severity : (data.severity || "low"),
                        precautions: precautionsArray,
                        redFlags: redFlagsArray,
                        confidence: (typeof cond !== 'string' && cond.confidence !== undefined) ? cond.confidence : 90
                    })),
                    severity: data.severity,
                    precautions: precautionsArray,
                    redFlags: redFlagsArray,
                    disclaimer: data.disclaimer || "Disclaimer: This is a preliminary assessment. Please consult a healthcare professional for an accurate diagnosis."
                });
            } else {
                setError('Error analyzing symptoms.');
            }
        } catch (err) {
            setError('Unable to reach the server. Please check your connection.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getSeverityColor = (severity) => {
        switch (severity.toLowerCase()) {
            case 'high': return '#EF4444'; // Red
            case 'medium': return '#F59E0B'; // Amber
            case 'low': return '#10B981'; // Green
            default: return 'var(--text-secondary)';
        }
    };

    return (
        <div className="animate-fade-in">
            <h1 className="page-title">AI Symptom Checker</h1>

            {!results ? (
                <div className="card" style={{ maxWidth: '700px', margin: '0 auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                        <HeartPulse color="var(--primary-color)" size={28} />
                        <h2 style={{ margin: 0 }}>How are you feeling today?</h2>
                    </div>

                    <p className="text-secondary mb-4">
                        Describe your symptoms in detail (e.g., "I have a severe headache, mild fever, and a runny nose for 2 days").
                        Our AI will analyze your input and provide potential insights.
                    </p>

                    <textarea
                        value={symptoms}
                        onChange={(e) => setSymptoms(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                if (!loading) {
                                    handleAnalyze();
                                }
                            }
                        }}
                        style={{
                            width: '100%',
                            height: '140px',
                            padding: '1rem',
                            borderRadius: '12px',
                            background: 'rgba(15, 23, 42, 0.5)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-color)',
                            marginBottom: '1rem',
                            resize: 'vertical',
                            fontSize: '1rem'
                        }}
                        placeholder="Type your symptoms here..."
                    ></textarea>

                    {error && <p style={{ color: '#EF4444', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}

                    <button
                        className="btn"
                        onClick={handleAnalyze}
                        disabled={loading}
                        style={{ width: '100%', padding: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', fontSize: '1.05rem' }}
                    >
                        {loading ? 'Analyzing...' : 'Analyze Symptoms'}
                    </button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '2rem' }}>

                    {/* Action Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                        <h2>Analysis Results</h2>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                className="btn"
                                onClick={() => setResults(null)}
                                style={{ background: 'transparent', border: '1px solid var(--border-color)' }}
                            >
                                Start Over
                            </button>
                            <button
                                className="btn"
                                onClick={() => navigate('/hospitals', { state: { condition: results.possibleConditions[0]?.name || '' } })}
                                style={{ background: '#EF4444' }}
                            >
                                Find Nearby Hospital
                            </button>
                        </div>
                    </div>

                    {/* Conditions List */}
                    {results?.possibleConditions?.length > 0 ? (
                        <div className="grid">
                            {results.possibleConditions.map((condition) => (
                                <div key={condition.id} className="card" style={{ borderTop: `4px solid ${getSeverityColor(condition.severity)}` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                        <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>{condition.name}</h3>
                                        <span style={{
                                            background: 'rgba(255, 255, 255, 0.1)',
                                            padding: '0.2rem 0.6rem',
                                            borderRadius: '12px',
                                            fontSize: '0.8rem',
                                            fontWeight: 600,
                                            color: getSeverityColor(condition.severity)
                                        }}>
                                            {condition.severity.toUpperCase()} SEVERITY
                                        </span>
                                    </div>

                                    <div style={{ marginBottom: '1.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Match Confidence:</span>
                                            <div style={{ flex: 1, background: 'rgba(255,255,255,0.1)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                                                <div style={{ width: `${condition.confidence}%`, background: 'var(--primary-color)', height: '100%' }}></div>
                                            </div>
                                            <span style={{ fontSize: '0.85rem' }}>{condition.confidence}%</span>
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '1.5rem' }}>
                                        <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Precautions</h4>
                                        <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.95rem' }}>
                                            {condition.precautions.map((precaution, idx) => (
                                                <li key={idx} style={{ marginBottom: '0.25rem' }}>{precaution}</li>
                                            ))}
                                        </ul>
                                    </div>

                                    {condition.redFlags && condition.redFlags.length > 0 && (
                                        <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                                            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#EF4444', margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>
                                                <AlertTriangle size={16} /> RED FLAGS (Seek immediate care if:)
                                            </h4>
                                            <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.9rem', color: '#FCA5A5' }}>
                                                {condition.redFlags.map((flag, idx) => (
                                                    <li key={idx} style={{ marginBottom: '0.25rem' }}>{flag}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                            <ShieldAlert size={48} color="var(--text-secondary)" style={{ margin: '0 auto 1rem auto' }} />
                            <h3>{results.message}</h3>
                        </div>
                    )}

                    {/* Disclaimer */}
                    <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '1.2rem', borderRadius: '12px', marginTop: '1rem' }}>
                        {results.disclaimer ? (
                            <p style={{ margin: 0, fontSize: '0.9rem', color: '#FCD34D', lineHeight: 1.5 }}>
                                {results.disclaimer.includes(':') ? (
                                    <>
                                        <strong>{results.disclaimer.split(':')[0]}:</strong> {results.disclaimer.substring(results.disclaimer.indexOf(':') + 1)}
                                    </>
                                ) : (
                                    <strong>{results.disclaimer}</strong>
                                )}
                            </p>
                        ) : (
                            <p style={{ margin: 0, fontSize: '0.9rem', color: '#FCD34D', lineHeight: 1.5 }}>
                                <strong>Disclaimer:</strong> This is a preliminary assessment. Please consult a healthcare professional for an accurate diagnosis.
                            </p>
                        )}
                    </div>

                </div>
            )}
        </div>
    );
};

export default SymptomChecker;
