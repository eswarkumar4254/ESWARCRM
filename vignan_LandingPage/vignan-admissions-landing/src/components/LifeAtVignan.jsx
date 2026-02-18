import React from 'react';
import { motion } from 'framer-motion';

const LifeAtVignan = () => {
    const cards = [
        { src: "/images/life/life_1.jpg", title: "Research & Innovation", link: "Explore Now →" },
        { src: "/images/life/life_4.jpg", title: "Agricultural Training", link: "Explore Now →" },
        { src: "/images/life/life_2.jpg", title: "Campus Life & Events", link: "Explore Now →" },
        { src: "/images/life/life_6.jpg", title: "Civil Engineering Workshop", link: "Explore Now →" },
        { src: "/images/life/life_3.jpg", title: "Collaborative Learning", link: "Explore Now →" },
        { src: "/images/life/life_5.jpg", title: "NCC & NSS Activities", link: "Explore Now →" },
        { src: "/images/library.jpg", title: "Library & Information Center", link: "Explore Now →" },
        { title: "VIGNAN MAHOTSAV", isSpecial: true } // Special card
    ];

    return (
        <section id="life-at-vignan" style={{
            position: 'relative',
            width: '100%',
            padding: '80px 0',
            overflow: 'hidden',
            background: '#ffffff'
        }}>


            <div className="container" style={{ position: 'relative', zIndex: 2, maxWidth: '1400px', margin: '0 auto', padding: '0 20px' }}>

                {/* Header Content Block */}
                <div style={{ marginBottom: '60px', textAlign: 'left' }}>
                    <h2 style={{
                        fontSize: '3rem',
                        fontWeight: '800',
                        marginBottom: '20px',
                        letterSpacing: '1px',
                        textTransform: 'uppercase',
                        color: '#0a2e5c'
                    }}>
                        LIFE AT VIGNAN UNIVERSITY
                    </h2>
                    <p style={{
                        fontSize: '1.1rem',
                        color: '#64748b',
                        maxWidth: '700px',
                        lineHeight: '1.6',
                        fontWeight: '400'
                    }}>
                        Experience a holistic academic environment where research, innovation, and cultural vibrancy converge.
                        Our campus fosters intellectual growth, hands-on training, and a community dedicated to excellence.
                    </p>
                </div>

                {/* Structured Card Grid */}
                <div className="life-grid" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '24px',
                    justifyContent: 'center'
                }}>
                    {cards.map((card, idx) => (
                        <Card key={idx} card={card} />
                    ))}
                </div>

            </div>
        </section>
    );
};

const Card = ({ card }) => {
    if (card.isSpecial) {
        return (
            <motion.div
                whileHover={{ scale: 1.03, translateY: -5 }}
                transition={{ duration: 0.3 }}
                style={{
                    height: '350px',
                    background: '#0a2e5c',
                    borderRadius: '16px',
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 10px 30px -5px rgba(10, 46, 92, 0.4)'
                }}
            >
                <h3 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'white', margin: 0, zIndex: 2 }}>VIGNAN</h3>
                <p style={{ fontSize: '1rem', fontWeight: '600', letterSpacing: '3px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.8)', marginTop: '8px', zIndex: 2 }}>Mahotsav</p>
                <div style={{ marginTop: '20px', width: '50px', height: '3px', background: '#f4c430' }}></div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial="rest"
            whileHover="hover"
            animate="rest"
            style={{
                height: '350px',
                position: 'relative',
                overflow: 'hidden',
                borderRadius: '16px',
                cursor: 'pointer',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
            }}
        >
            <motion.img
                src={card.src}
                alt={card.title}
                variants={{
                    rest: { scale: 1 },
                    hover: { scale: 1.1 }
                }}
                transition={{ duration: 0.5 }}
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                }}
            />

            {/* Gradient Overlay for Text Readability */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 50%, transparent 100%)',
                zIndex: 1
            }}></div>

            {/* Content - Bottom Left */}
            <div style={{
                position: 'absolute',
                bottom: '24px',
                left: '24px',
                zIndex: 2,
                textAlign: 'left',
                width: 'calc(100% - 48px)'
            }}>
                <h3 style={{
                    fontSize: '1.35rem',
                    fontWeight: '700',
                    color: 'white',
                    margin: '0 0 8px 0',
                    lineHeight: '1.2'
                }}>
                    {card.title}
                </h3>
                {card.link && (
                    <motion.div
                        variants={{
                            rest: { x: 0 },
                            hover: { x: 5 }
                        }}
                        transition={{ duration: 0.3 }}
                    >
                        <span style={{
                            fontSize: '0.9rem',
                            color: '#fbbf24',
                            textTransform: 'uppercase',
                            letterSpacing: '1px',
                            fontWeight: '600',
                            display: 'inline-block'
                        }}>
                            {card.link}
                        </span>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
};

export default LifeAtVignan;
