import { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Activity, AlertTriangle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const Chatbot = () => {
    const [messages, setMessages] = useState([
        { id: 1, sender: 'model', text: 'Hello! I am HealthAI, your personal medical assistant. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = { id: Date.now(), sender: 'user', text: input.trim() };

        // Create connection history formatted for Gemini
        const chatHistory = [...messages, userMessage].map(msg => ({
            sender: msg.sender,
            text: msg.text
        }));

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/chat/message`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: userMessage.text,
                    history: chatHistory.slice(0, -1) // Send all previous messages excluding the new one we just typed (it goes in message body)
                })
            });

            const data = await res.json();

            if (data.success) {
                setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'model', text: data.reply }]);
            } else {
                setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'model', text: data.reply || 'I encountered an error connecting to my core services.' }]);
            }
        } catch (error) {
            console.error("Chat error:", error);
            setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'model', text: 'Connection failed. Please ensure your internet connection is active.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 4rem)', maxHeight: '100%' }}>

            <div style={{ marginBottom: '1.5rem' }}>
                <h1 className="page-title">HealthAI Assistant</h1>
                <p className="text-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <AlertTriangle size={16} color="#F59E0B" />
                    Our AI provides general informational guidance and is not a replacement for professional medical diagnosis.
                </p>
            </div>

            <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '0', overflow: 'hidden' }}>

                {/* Chat History Area */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            style={{
                                display: 'flex',
                                flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row',
                                alignItems: 'flex-start',
                                gap: '1rem',
                                maxWidth: '85%',
                                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                            }}
                        >
                            {/* Avatar */}
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                background: msg.sender === 'user' ? 'var(--primary-color)' : 'rgba(255,255,255,0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                {msg.sender === 'user' ? <User size={20} color="#0F172A" /> : <Bot size={20} color="var(--primary-color)" />}
                            </div>

                            {/* Message Bubble */}
                            <div style={{
                                background: msg.sender === 'user' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.05)',
                                border: msg.sender === 'user' ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid var(--border-color)',
                                padding: '1rem 1.5rem',
                                borderRadius: msg.sender === 'user' ? '1.5rem 0.5rem 1.5rem 1.5rem' : '0.5rem 1.5rem 1.5rem 1.5rem',
                                color: 'var(--text-color)',
                                fontSize: '0.95rem',
                                lineHeight: '1.6'
                            }}>
                                {msg.sender === 'user' ? (
                                    msg.text
                                ) : (
                                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Typing Indicator */}
                    {isLoading && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', alignSelf: 'flex-start' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Bot size={20} color="var(--primary-color)" />
                            </div>
                            <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '0.5rem 1.5rem 1.5rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Activity size={18} className="animate-spin text-secondary" />
                                <span className="text-secondary" style={{ fontSize: '0.9rem' }}>HealthAI is typing...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.2)' }}>
                    <form onSubmit={handleSend} style={{ display: 'flex', gap: '1rem' }}>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type your health-related question here..."
                            className="input-field"
                            style={{ flex: 1, margin: 0 }}
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            className="btn"
                            disabled={isLoading || !input.trim()}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '60px', padding: 0 }}
                            aria-label="Send message"
                        >
                            <Send size={20} />
                        </button>
                    </form>
                </div>

            </div>
        </div>
    );
};

export default Chatbot;
