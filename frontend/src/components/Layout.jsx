import { Outlet, NavLink } from 'react-router-dom';
import { Home, Stethoscope, MapPin, FileText, Bell, Video, MessageSquareHeart } from 'lucide-react';

const Layout = () => {
    const navItems = [
        { name: 'Health Vault', path: '/vault', icon: <Home size={20} /> },
        { name: 'Symptom Checker', path: '/symptoms', icon: <Stethoscope size={20} /> },
        { name: 'Hospital Finder', path: '/hospitals', icon: <MapPin size={20} /> },
        { name: 'Prescription OCR', path: '/ocr', icon: <FileText size={20} /> },
        { name: 'Reminders', path: '/reminders', icon: <Bell size={20} /> },
        { name: 'Teleconsultation', path: '/tele', icon: <Video size={20} /> },
        { name: 'AI Chatbot', path: '/chatbot', icon: <MessageSquareHeart size={20} /> },
    ];

    return (
        <div className="layout">
            <aside className="sidebar">
                <div className="logo">
                    <Stethoscope color="var(--primary-color)" size={28} />
                    HealthAI
                </div>
                <nav>
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                        >
                            {item.icon}
                            {item.name}
                        </NavLink>
                    ))}
                </nav>
            </aside>
            <main className="main-content animate-fade-in">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
