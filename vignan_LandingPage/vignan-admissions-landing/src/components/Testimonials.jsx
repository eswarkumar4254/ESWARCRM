import React from 'react';
import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

const guests = [
    {
        name: "Smt. Nirmala Sitharaman",
        title: "Hon'ble Minister of Finance, India",
        quote: "As India grows with technology, seize the unique opportunities and lead with innovation.",
        image: "/images/Nirmala Sitharamam.jpg",
        size: "large"
    },
    {
        name: "Shri Nitin Gadkari",
        title: "Minister of Road Transport & Highways",
        quote: "Future lay in the conversion of knowledge into wealth. Vignan is doing exactly that.",
        image: "/images/Nithin Gadkari.cms",
        size: "medium"
    },
    {
        name: "Shri M. Venkaiah Naidu",
        title: "Former Vice President of India",
        quote: "Vignan is an educational hub in this part of the country, nurturing the next generation.",
        image: "/images/Venkaiah-naidu.avif",
        size: "medium"
    },
    {
        name: "Shri Pullela Gopichand",
        title: "Chief National Badminton Coach",
        quote: "Vignan is an inspiration, producing gems who will be taking the country forward.",
        image: "/images/Pullela Gopichand.jpeg",
        size: "small"
    },
    {
        name: "Dr. Kailash Satyarthi",
        title: "Nobel Peace Laureate",
        quote: "Vignan has been doing a wonderful job. The knowledge here helps students kiss the sky.",
        image: "/images/Kailash Satyarthi.jpg",
        size: "medium"
    },
    {
        name: "Prof D.P. Singh",
        title: "Former UGC Chairman",
        quote: "Skills and values acquired at Vignan help students become job givers, not job seekers.",
        image: "/images/Prof D.P. Singh.jpg",
        size: "small"
    }
];

const Testimonials = () => {
    return (
        <section id="testimonials" style={{
            background: '#ffffff',
            padding: '120px 0',
            fontFamily: 'Inter, sans-serif',
            overflow: 'hidden'
        }}>
            <div className="container" style={{ maxWidth: '1400px' }}>

                {/* Header Section */}
                <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                    <motion.span
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        style={{ background: '#f1f5f9', color: '#64748b', padding: '6px 16px', borderRadius: '50px', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}
                    >
                        Testimonials
                    </motion.span>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        style={{ fontSize: '3.5rem', fontWeight: '900', color: '#111827', margin: '20px 0', lineHeight: '1.1' }}
                    >
                        Trusted by leaders <br />
                        <span style={{ color: '#64748b' }}>from various industries</span>
                    </motion.h2>
                    <p style={{ color: '#4b5563', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
                        Learn why distinguished personalities trust Vignan University to shape the future of India's youth.
                    </p>
                </div>

                {/* Floating Image Grid with Comments */}
                <div className="testimonials-grid" style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: '40px',
                    alignItems: 'flex-start',
                    maxWidth: '1200px',
                    margin: '0 auto'
                }}>
                    {guests.map((guest, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1, duration: 0.6 }}
                            style={{
                                width: guest.size === 'large' ? '400px' : guest.size === 'medium' ? '320px' : '280px',
                                textAlign: 'center'
                            }}
                        >
                            {/* Image Part */}
                            <div style={{
                                width: '100%',
                                height: guest.size === 'large' ? '450px' : '300px',
                                borderRadius: '24px',
                                overflow: 'hidden',
                                marginBottom: '25px',
                                boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
                                border: '1px solid #f3f4f6',
                                background: '#f9fafb',
                                position: 'relative'
                            }}>
                                <img
                                    src={guest.image}
                                    alt={guest.name}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        filter: 'grayscale(0.2)',
                                        transition: 'all 0.4s ease'
                                    }}
                                    onMouseOver={(e) => {
                                        e.currentTarget.style.filter = 'grayscale(0)';
                                        e.currentTarget.style.transform = 'scale(1.05)';
                                    }}
                                    onMouseOut={(e) => {
                                        e.currentTarget.style.filter = 'grayscale(0.2)';
                                        e.currentTarget.style.transform = 'scale(1)';
                                    }}
                                />
                                <div style={{
                                    position: 'absolute',
                                    top: '20px',
                                    right: '20px',
                                    background: 'rgba(255,255,255,0.9)',
                                    borderRadius: '50%',
                                    padding: '10px',
                                    boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                                }}>
                                    <Quote size={20} color="#0a2e5c" fill="#0a2e5c" opacity={0.1} />
                                </div>
                            </div>

                            {/* Comment Part - Placed under images as requested */}
                            <div style={{ padding: '0 10px' }}>
                                <h4 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#111827', margin: '0 0 5px 0' }}>{guest.name}</h4>
                                <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#0a2e5c', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '15px' }}>
                                    {guest.title}
                                </p>
                                <p style={{
                                    fontSize: '1rem',
                                    color: '#4b5563',
                                    lineHeight: '1.6',
                                    fontStyle: 'italic',
                                    position: 'relative'
                                }}>
                                    "{guest.quote}"
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Bottom Button */}
                <div style={{ textAlign: 'center', marginTop: '80px' }}>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        style={{
                            background: '#111827',
                            color: 'white',
                            padding: '16px 40px',
                            borderRadius: '50px',
                            border: 'none',
                            fontWeight: '700',
                            fontSize: '1rem',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '10px',
                            boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                        }}
                    >
                        Read Success Stories →
                    </motion.button>
                </div>

            </div>
        </section>
    );
};

export default Testimonials;
