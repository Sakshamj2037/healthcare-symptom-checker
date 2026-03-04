import { useState, useEffect, useRef } from 'react';
import { UploadCloud, File, Activity, Trash2, Download, ExternalLink, Calendar, FileText } from 'lucide-react';

const HealthVault = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Upload State
    const [uploading, setUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [title, setTitle] = useState('');
    const [type, setType] = useState('Lab Report');
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchRecords();
    }, []);

    const fetchRecords = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/vault/list`);
            const data = await res.json();
            if (data.success) {
                setRecords(data.data);
            } else {
                setError(data.message || 'Failed to fetch vault records.');
            }
        } catch (err) {
            setError('Network error connecting to Health Vault.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleFileSelect = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!selectedFile || !title.trim()) {
            setError('Please provide a document title and select a file.');
            return;
        }

        try {
            setUploading(true);
            setError('');

            const formData = new FormData();
            formData.append('document', selectedFile);
            formData.append('title', title);
            formData.append('type', type);

            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/vault/upload`, {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();

            if (data.success) {
                // Reset form
                setSelectedFile(null);
                setTitle('');
                setType('Lab Report');
                if (fileInputRef.current) fileInputRef.current.value = '';

                // Refresh list
                fetchRecords();
            } else {
                setError(data.message || 'Error uploading file.');
            }

        } catch (err) {
            setError('Network error during upload.');
            console.error(err);
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Secure delete: Are you sure you want to remove this record from your vault?')) return;

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/vault/${id}`, {
                method: 'DELETE'
            });
            const data = await res.json();
            if (data.success) {
                fetchRecords();
            } else {
                alert('Failed to delete file.');
            }
        } catch (err) {
            console.error('Delete error', err);
        }
    };

    return (
        <div className="animate-fade-in">
            <h1 className="page-title">Unified Health Vault</h1>
            <p className="text-secondary mb-4">Securely store, organize, and access all your medical records in one encrypted location.</p>

            {error && <div style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.2)', marginBottom: '2rem' }}>{error}</div>}

            <div className="grid">
                {/* Upload Container */}
                <div className="card" style={{ gridColumn: '1 / -1', background: 'rgba(255,255,255,0.02)' }}>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '1.2rem' }}>
                        <UploadCloud size={20} color="var(--primary-color)" /> Upload New Document
                    </h2>

                    <form onSubmit={handleUpload} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Document Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                placeholder="e.g. Annual Blood Test 2026"
                                className="input-field"
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Record Type</label>
                            <select value={type} onChange={e => setType(e.target.value)} className="input-field">
                                <option value="Lab Report">Lab Report</option>
                                <option value="Prescription">Prescription</option>
                                <option value="Medical Bill">Medical Bill</option>
                                <option value="Vaccination">Vaccination</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>File (PDF/Image)</label>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileSelect}
                                style={{
                                    width: '100%',
                                    padding: '0.6rem',
                                    background: 'rgba(0,0,0,0.2)',
                                    border: '1px dashed var(--border-color)',
                                    borderRadius: '8px',
                                    color: 'var(--text-secondary)',
                                    cursor: 'pointer'
                                }}
                            />
                        </div>

                        <div>
                            <button type="submit" className="btn" disabled={uploading} style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
                                {uploading ? <><Activity size={18} className="animate-spin" /> Uploading...</> : <><UploadCloud size={18} /> Save to Vault</>}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Records Listing */}
                {loading ? (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem' }}>
                        <Activity size={40} className="text-secondary animate-spin" style={{ margin: '0 auto' }} />
                        <p className="text-secondary mt-4">Decrypting vault contents...</p>
                    </div>
                ) : records.length === 0 ? (
                    <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem' }}>
                        <FileText size={48} color="var(--text-secondary)" style={{ margin: '0 auto 1rem auto', opacity: 0.5 }} />
                        <h3>Your Vault is Empty</h3>
                        <p className="text-secondary mt-2">Upload your first lab report or prescription to get started.</p>
                    </div>
                ) : (
                    records.map(record => (
                        <div key={record._id} className="card animate-fade-in" style={{ display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '0.8rem', borderRadius: '12px' }}>
                                        <File size={24} color="#10B981" />
                                    </div>
                                    <div>
                                        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{record.title}</h3>
                                        <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: '4px', color: 'var(--text-secondary)' }}>{record.type}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(record._id)}
                                    style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', opacity: 0.7 }}
                                    title="Delete Record"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                                <Calendar size={14} />
                                {new Date(record.date).toLocaleDateString()}
                                <span style={{ margin: '0 0.5rem' }}>•</span>
                                {record.fileSize}
                            </div>

                            <div style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem' }}>
                                <a
                                    href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${record.fileUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn"
                                    style={{ flex: 1, textDecoration: 'none', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', background: 'transparent', border: '1px solid var(--border-color)' }}
                                >
                                    <ExternalLink size={16} /> View
                                </a>
                                <a
                                    href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${record.fileUrl}`}
                                    download={record.fileName}
                                    className="btn"
                                    style={{ flex: 1, textDecoration: 'none', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', background: 'var(--primary-color)' }}
                                >
                                    <Download size={16} /> Download
                                </a>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default HealthVault;
