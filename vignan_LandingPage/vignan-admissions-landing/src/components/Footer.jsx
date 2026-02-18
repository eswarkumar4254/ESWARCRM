import React, { useState, useEffect } from 'react';
import { Facebook, Linkedin, Instagram, ArrowUp } from 'lucide-react';

const Footer = () => {
    const [showScroll, setShowScroll] = useState(false);

    useEffect(() => {
        const checkScrollTop = () => {
            if (!showScroll && window.pageYOffset > 300) {
                setShowScroll(true);
            } else if (showScroll && window.pageYOffset <= 300) {
                setShowScroll(false);
            }
        };

        window.addEventListener('scroll', checkScrollTop);
        return () => window.removeEventListener('scroll', checkScrollTop);
    }, [showScroll]);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    return (
        <footer id="footer" style={{
            fontFamily: 'Inter, sans-serif',
            width: '100%',
            padding: 0,
            margin: 0,
            position: 'relative',
            overflow: 'hidden',
            background: '#ffffffff'
        }}>

            {/* 1. Background Image with Parallax Effect */}
            <div style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url('/images/footer_bg.jpg')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                zIndex: 1
            }} />

            {/* 2. Semi-Transparent Overlay for Legibility */}
            <div className="footer-content" style={{
                position: 'relative',
                zIndex: 2,
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(4px)',
                padding: '25px 20px', // Significantly reduced padding
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
            }}>

                {/* Official Logo Unit */}
                <div style={{ marginBottom: '10px' }}>
                    <img
                        src="images/Vignan-Logo-1.png"
                        alt="Vignan University Logo"
                        style={{
                            height: '50px', // Reduced height
                            width: 'auto',
                            objectFit: 'contain'
                        }}
                    />
                </div>

                {/* Institutional Title */}
                <div style={{ marginBottom: '10px', maxWidth: '850px' }}>
                    <h3 style={{
                        fontSize: '1rem', // Reduced font size
                        fontWeight: '700',
                        color: '#0f172a',
                        lineHeight: '1.3',
                        margin: 0
                    }}>
                        Vignan's Foundation for Science, Technology and Research <br />
                        <span style={{ fontWeight: '500', fontSize: '0.85rem', color: '#64748b' }}>(Deemed to be University)</span>
                    </h3>
                </div>

                {/* Contact Information */}
                <div style={{
                    color: '#334155',
                    fontSize: '0.85rem',
                    lineHeight: '1.5',
                    marginBottom: '15px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: '15px',
                    alignItems: 'center'
                }}>
                    <span><strong>Address:</strong> Vadlamudi, Guntur-522213</span>
                    <span style={{ width: '4px', height: '4px', background: '#cbd5e1', borderRadius: '50%' }}></span>
                    <span><strong>Phone:</strong> 7799 427 427</span>
                    <span style={{ width: '4px', height: '4px', background: '#cbd5e1', borderRadius: '50%' }}></span>
                    <span>
                        <strong>Email:</strong> <span style={{ color: '#059669', fontWeight: '600' }}>admissions@vignan.ac.in</span>
                    </span>
                </div>

                {/* Social Icons */}
                <div style={{ display: 'flex', gap: '10px' }}>
                    {[Linkedin, Facebook, Instagram].map((Icon, idx) => (
                        <div key={idx} style={{
                            width: '32px', // Reduced size
                            height: '32px',
                            borderRadius: '50%',
                            background: 'white',
                            border: '1px solid #e2e8f0',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            color: '#475569',
                            cursor: 'pointer',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
                            transition: 'all 0.3s ease'
                        }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.borderColor = '#2563eb';
                                e.currentTarget.style.color = '#2563eb';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.borderColor = '#e2e8f0';
                                e.currentTarget.style.color = '#475569';
                            }}
                        >
                            <Icon size={14} strokeWidth={1.5} />
                        </div>
                    ))}
                </div>
            </div>

            {/* 3. High-Contrast Copyright Bar */}
            <div style={{
                background: '#0f172a',
                padding: '12px 0', // Reduced padding
                color: '#94a3b8',
                fontSize: '0.8rem',
                position: 'relative',
                zIndex: 10
            }}>
                <div className="container footer-copyright" style={{
                    maxWidth: '1300px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0 20px',
                    flexWrap: 'wrap',
                    gap: '10px'
                }}>
                    <p style={{ margin: 0 }}>
                        © Copyright <span style={{ color: '#ffffff', fontWeight: '700' }}>VFSTR 2026</span> All Rights Reserved
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>Powered by</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <div style={{
                                    width: '20px',
                                    height: '20px',
                                    background: '#1e293b',
                                    borderRadius: '4px',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    fontSize: '0.55rem',
                                    color: 'white',
                                    fontWeight: 'bold'
                                }}>NT</div>
                                <span style={{ color: 'white', fontWeight: '600', letterSpacing: '0.5px' }}>NeuralTrix AI</span>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* Scroll To Top Button (Dynamic & Fixed) */}
            <button
                onClick={scrollToTop}
                style={{
                    position: 'fixed',
                    bottom: '20px',
                    right: '20px',
                    zIndex: 100,
                    background: '#102cb9ff', // Green
                    border: 'none',
                    borderRadius: '6px',
                    width: '45px',
                    height: '45px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: '0 4px 15px rgba(22, 16, 185, 0.4)',
                    opacity: showScroll ? 1 : 0,
                    transform: showScroll ? 'translateY(0)' : 'translateY(20px)',
                    pointerEvents: showScroll ? 'auto' : 'none'
                }}
                onMouseOver={(e) => {
                    e.currentTarget.style.background = '#130596ff';
                    e.currentTarget.style.transform = 'translateY(-5px)';
                }}
                onMouseOut={(e) => {
                    e.currentTarget.style.background = '#2110b9ff';
                    e.currentTarget.style.transform = 'translateY(0)';
                }}
                title="Scroll to Top"
            >
                <ArrowUp size={22} color="white" strokeWidth={2.5} />
            </button>
        </footer>
    );
};
export default Footer;
