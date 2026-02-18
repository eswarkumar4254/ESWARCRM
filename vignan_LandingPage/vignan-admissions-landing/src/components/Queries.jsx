import React from 'react';
import { motion } from 'framer-motion';

const Queries = () => {
    return (
        <section id="queries" style={{
            background: '#ffffff',
            padding: '60px 0',
            fontFamily: 'Inter, sans-serif',
            borderTop: '1px solid #f1f5f9'
        }}>
            <div className="container queries-container" style={{
                maxWidth: '1200px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '40px',
                flexWrap: 'wrap'
            }}>
                <div style={{ textAlign: 'left' }}>
                    <h2 style={{
                        fontSize: '2rem',
                        fontWeight: '800',
                        color: '#0a2e5c',
                        margin: '0 0 10px 0',
                        textDecoration: 'underline',
                        textDecorationColor: 'rgba(10, 46, 92, 0.2)',
                        textUnderlineOffset: '8px'
                    }}>
                        Have Queries?
                    </h2>

                    <p style={{
                        fontSize: '1.2rem',
                        color: '#475569',
                        margin: '15px 0 5px 0',
                        fontWeight: '500'
                    }}>
                        Our experts are here to assist you with all your needs.
                    </p>

                    <p style={{
                        fontSize: '0.9rem',
                        color: '#94a3b8',
                        margin: 0
                    }}>
                        Monday To Saturday - 9am To 5pm (Except Public Holidays)
                    </p>
                </div>

                <motion.button
                    whileHover={{ scale: 1.05, background: '#1e40af' }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                        background: '#0a2e5c',
                        color: 'white',
                        padding: '16px 40px',
                        borderRadius: '4px',
                        border: 'none',
                        fontWeight: '700',
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        textTransform: 'uppercase',
                        letterSpacing: '1px'
                    }}
                >
                    TALK TO COUNSELLORS →
                </motion.button>
            </div>
        </section>
    );
};

export default Queries;
