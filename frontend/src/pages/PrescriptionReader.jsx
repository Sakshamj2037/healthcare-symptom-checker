import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileImage, CheckCircle, Activity, BellPlus, Info } from 'lucide-react';

const PrescriptionReader = () => {
    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [error, setError] = useState('');

    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            if (!selectedFile.type.startsWith('image/')) {
                setError('Please upload a valid image file (JPG, PNG).');
                return;
            }
            setFile(selectedFile);
            setPreviewUrl(URL.createObjectURL(selectedFile));
            setError('');
            setResults(null);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            fileInputRef.current.files = e.dataTransfer.files;
            handleFileChange({ target: fileInputRef.current });
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setError('Please select an image first.');
            return;
        }

        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('prescription', file);

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/ocr/extract`, {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (data.success) {
                setResults(data.data);
            } else {
                setError(data.message || 'Error parsing prescription.');
            }
        } catch (err) {
            setError('Network error: Unable to reach the OCR server.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const clearForm = () => {
        setFile(null);
        setPreviewUrl('');
        setResults(null);
        setError('');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="animate-fade-in">
            <h1 className="page-title">Digital Prescription Scanner</h1>

            <div className="grid">
                {/* Upload Area */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <h3>Upload Document</h3>
                    <p className="text-secondary mt-2 mb-4">
                        Upload a clear photo of your handwritten or printed prescription for instant analysis.
                    </p>

                    <div
                        style={{
                            border: `2px dashed ${previewUrl ? 'var(--primary-color)' : 'var(--border-color)'}`,
                            borderRadius: '12px',
                            padding: '2rem',
                            textAlign: 'center',
                            background: previewUrl ? 'rgba(79, 70, 229, 0.05)' : 'rgba(255, 255, 255, 0.02)',
                            cursor: 'pointer',
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            transition: 'all 0.3s ease'
                        }}
                        onClick={() => fileInputRef.current.click()}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/*"
                            style={{ display: 'none' }}
                        />

                        {previewUrl ? (
                            <div style={{ position: 'relative', width: '100%', height: '200px' }}>
                                <img
                                    src={previewUrl}
                                    alt="Prescription preview"
                                    style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '8px' }}
                                />
                            </div>
                        ) : (
                            <>
                                <UploadCloud size={48} color="var(--primary-color)" style={{ marginBottom: '1rem' }} />
                                <h4 style={{ margin: '0 0 0.5rem 0' }}>Drag & Drop your prescription</h4>
                                <p className="text-secondary" style={{ fontSize: '0.9rem', margin: 0 }}>or click to browse files</p>
                            </>
                        )}
                    </div>

                    {error && <p style={{ color: '#EF4444', marginTop: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>{error}</p>}

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                        {previewUrl && (
                            <button
                                className="btn"
                                onClick={(e) => { e.stopPropagation(); clearForm(); }}
                                style={{ flex: 1, background: 'transparent', border: '1px solid var(--border-color)' }}
                                disabled={loading}
                            >
                                Clear
                            </button>
                        )}
                        <button
                            className="btn"
                            onClick={handleUpload}
                            disabled={!file || loading}
                            style={{ flex: previewUrl ? 2 : 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
                        >
                            {loading ? (
                                <><Activity size={18} style={{ animation: 'spin 2s linear infinite' }} /> Scanning...</>
                            ) : (
                                <><FileImage size={18} /> Parse Prescription</>
                            )}
                        </button>
                    </div>
                </div>

                {/* Results Area */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <h3>Analysis Results</h3>

                    {!results && !loading && (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '2rem' }}>
                            <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '50%', marginBottom: '1rem' }}>
                                <Info size={32} color="var(--text-secondary)" />
                            </div>
                            <p className="text-secondary">Upload a prescription to see the extracted medicines, dosages, and recommended timings here.</p>
                        </div>
                    )}

                    {loading && (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '2rem' }}>
                            <p className="text-secondary animate-pulse" style={{ fontSize: '1.1rem' }}>Extracting text using Optical Character Recognition...</p>
                        </div>
                    )}

                    {results && (
                        <div className="animate-fade-in" style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                            <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '1rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <CheckCircle size={20} color="#10B981" />
                                <span style={{ color: '#10B981', fontWeight: 600 }}>Scan Successful</span>
                            </div>

                            <div>
                                <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                                    Identified Medicines
                                </h4>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    {results.medicines.map((med, i) => (
                                        <span key={i} style={{ background: 'var(--primary-color)', padding: '0.5rem 1rem', borderRadius: '30px', fontWeight: 500 }}>
                                            {med}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                                    <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Dosages Detected</h4>
                                    <ul style={{ paddingLeft: '1.2rem', margin: 0 }}>
                                        {results.dosages.length > 0
                                            ? results.dosages.map((d, i) => <li key={i}>{d}</li>)
                                            : <li className="text-secondary">None found</li>
                                        }
                                    </ul>
                                </div>

                                <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                                    <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Timings Detected</h4>
                                    <ul style={{ paddingLeft: '1.2rem', margin: 0 }}>
                                        {results.timings.length > 0
                                            ? results.timings.map((t, i) => <li key={i}>{t}</li>)
                                            : <li className="text-secondary">None found</li>
                                        }
                                    </ul>
                                </div>
                            </div>

                            <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
                                <button
                                    className="btn"
                                    onClick={() => navigate('/reminders')}
                                    style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', background: 'var(--accent-color)' }}
                                >
                                    <BellPlus size={18} /> Add to Reminders
                                </button>
                            </div>

                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PrescriptionReader;
