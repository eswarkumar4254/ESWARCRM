import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight } from 'lucide-react';

const Header = () => {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const isScrolled = window.scrollY > 20;
            if (isScrolled !== scrolled) {
                setScrolled(isScrolled);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [scrolled]);

    return (
        <motion.header
            className={`navbar ${scrolled ? 'scrolled' : ''}`}
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <div className="logo">
                <img src="/images/main_logo.png" alt="Vignan University" style={{ height: '50px' }} />
            </div>

            <nav className={`nav-links ${menuOpen ? 'active' : ''}`}>
                <a href="#home" className="nav-link">Home</a>
                <a href="#about" className="nav-link">About</a>
                <a href="#programs" className="nav-link">Programs</a>
                <a href="#process" className="nav-link">Admissions</a>
                <a href="#life-at-vignan" className="nav-link">Campus Life</a>
                <a href="#footer" className="nav-link">Contact</a>
            </nav>

            <div className="nav-actions">
                <motion.button
                    className="btn btn-primary"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' })}
                >
                    Apply Now <ArrowRight size={16} style={{ marginLeft: '5px', verticalAlign: 'middle' }} />
                </motion.button>
                <div className="mobile-toggle" onClick={() => setMenuOpen(!menuOpen)}>
                    {menuOpen ? <X size={24} /> : <Menu size={24} />}
                </div>
            </div>
        </motion.header>
    );
};

export default Header;
