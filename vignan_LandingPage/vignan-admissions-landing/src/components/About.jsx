import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const images = [
    "/images/building_1.jpg",
    "/images/building_2.jpg",
    "/images/building_3.jpg",
    "/images/building_4.jpg",
    "/images/building_5.jpg",
    "/images/building_6.jpg",
    "/images/building_7.jpg",
    "/images/building_8.jpg"
];

const About = () => {
    const [currentImage, setCurrentImage] = useState(0);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 992);
        handleResize();
        window.addEventListener('resize', handleResize);

        const timer = setInterval(() => {
            setCurrentImage((prev) => (prev + 1) % images.length);
        }, 4000);

        return () => {
            clearInterval(timer);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const slideVariants = {
        enter: {
            x: 500,
            opacity: 0
        },
        center: {
            zIndex: 1,
            x: 0,
            opacity: 1
        },
        exit: {
            zIndex: 0,
            x: -500,
            opacity: 0
        }
    };

    return (
        <section id="about" className="section" style={{ background: '#fff', padding: '6rem 0', overflow: 'hidden' }}>
            <div className="container" style={{ maxWidth: '1400px' }}>
                <motion.div
                    initial="rest"
                    whileHover="hover"
                    animate="rest"
                    className="about-content-grid"
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1.5fr 1fr',
                        gap: '4rem',
                        alignItems: 'start'
                    }}
                >

                    {/* Left Side: Text Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        variants={{ hover: { x: 20, transition: { duration: 0.5, ease: "easeOut" } } }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <h2 style={{
                            textAlign: 'left',
                            fontSize: '2.5rem',
                            fontWeight: '800',
                            color: '#0b003dff',
                            marginBottom: '2rem',
                            textTransform: 'uppercase',
                            letterSpacing: '-1px'
                        }}>
                            ABOUT VIGNAN'S UNIVERSITY
                        </h2>

                        <div style={{ color: '#334155', fontSize: '1.1rem', lineHeight: '1.7' }}>
                            <p style={{ marginBottom: '1.5rem' }}>
                                Vignan's Foundation for Science, Technology & Research (Deemed to be University) is one of India's leading higher education institutions, with its flagship campus at Vadlamudi, Andhra Pradesh. Recognized among the nation's top multidisciplinary universities, Vignan offers a wide range of undergraduate, postgraduate, and doctoral programs across diverse disciplines.
                            </p>

                            <p style={{ marginBottom: '1.5rem' }}>
                                For decades, Vignan's University has nurtured and empowered generations of students to realize their full potential. Its seasoned faculty and state-of-the-art infrastructure create an environment where world-class education meets practical application.
                            </p>

                            <p style={{ marginBottom: '1.5rem', fontWeight: '600' }}>
                                To make its legacy of excellence accessible to a wider community, Vignan's University has expanded its presence through multiple campuses:
                            </p>

                            <ul style={{ marginBottom: '2rem', paddingLeft: '1.2rem', listStyleType: 'disc' }}>
                                <li style={{ marginBottom: '0.8rem' }}>Vignan's University Vadlamudi Campus, Andhra Pradesh (Main Campus)</li>
                                <li style={{ marginBottom: '0.8rem' }}>Vignan's NIRF Ranked Research Centers</li>
                                <li style={{ marginBottom: '0.8rem' }}>Department of Pharmaceutical Sciences, Guntur</li>
                                <li style={{ marginBottom: '0.8rem' }}>Vignan's Lara & Vignan's Nirula Specialized Wings</li>
                            </ul>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                style={{
                                    background: '#07011eff',
                                    color: 'white',
                                    padding: '1rem 2.0rem',
                                    fontSize: '1rem',
                                    fontWeight: 'bold',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px'
                                }}
                            >
                                KNOW MORE <span style={{ fontSize: '1.2rem' }}>→</span>
                            </motion.button>
                        </div>
                    </motion.div>

                    {/* Right Side: Slideshow (One at a time) */}
                    <motion.div
                        className="about-slider"
                        variants={{ hover: { x: 20, transition: { duration: 0.5, ease: "easeOut" } } }}
                        style={{ position: 'relative', height: '600px', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.12)' }}
                    >
                        <AnimatePresence initial={false}>
                            <motion.img
                                key={currentImage}
                                src={images[currentImage]}
                                variants={slideVariants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{
                                    x: { type: "spring", stiffness: 300, damping: 30 },
                                    opacity: { duration: 0.4 }
                                }}
                                style={{
                                    position: 'absolute',
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover'
                                }}
                            />
                        </AnimatePresence>

                        {/* Pagination Dots */}
                        <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px', zIndex: 3 }}>
                            {images.map((_, idx) => (
                                <div
                                    key={idx}
                                    style={{
                                        width: idx === currentImage ? '24px' : '8px',
                                        height: '8px',
                                        borderRadius: '4px',
                                        background: idx === currentImage ? '#cc0000' : 'rgba(255,255,255,0.5)',
                                        transition: 'all 0.3s'
                                    }}
                                />
                            ))}
                        </div>
                    </motion.div>

                </motion.div>
            </div>
        </section>
    );
};

export default About;
