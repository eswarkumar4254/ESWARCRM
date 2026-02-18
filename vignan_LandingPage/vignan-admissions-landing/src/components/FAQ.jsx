import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';

const faqs = [
    { question: "What are the age and qualification details to appear for VSAT exam?", answer: "Candidates should be born on or after 1st July 2003. A pass in Intermediate or its equivalent with minimum 60% aggregate marks." },
    { question: "What is the test pattern of VSAT?", answer: "VSAT is a computer-based online test. It consists of multiple-choice questions from Physics, Chemistry, and Mathematics/Biology." },
    { question: "How many questions are asked in VSAT?", answer: "The examination consists of 120 questions. 30 in Physics, 30 in Chemistry, and 60 in Mathematics/Biology." },
    { question: "What is the last date to apply for VSAT?", answer: "The last date to apply for VSAT is April 15th, 2026." },
    { question: "When are VSAT results announced?", answer: "VSAT results will be announced on May 20th, 2026." },
];

const FAQ = () => {
    return (
        <section id="faq" className="section" style={{ background: 'white' }}>
            <div className="container" style={{ maxWidth: '800px' }}>
                <div className="section-title">
                    <span>Queries?</span>
                    <h2>Frequently Asked Questions</h2>
                    <p>Get answers to common questions about the VSAT exam and admission process.</p>
                </div>

                <div className="faq-list" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {faqs.map((faq, index) => (
                        <FAQItem key={index} faq={faq} />
                    ))}
                </div>
            </div>
        </section>
    );
};

const FAQItem = ({ faq }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div
            className="faq-item"
            onClick={() => setIsOpen(!isOpen)}
            style={{
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                overflow: 'hidden',
                cursor: 'pointer',
                background: isOpen ? '#f8fafc' : 'white'
            }}
        >
            <div style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ margin: 0, color: 'var(--primary)', flex: 1, paddingRight: '1rem' }}>{faq.question}</h4>
                {isOpen ? <ChevronUp size={20} color="var(--primary)" /> : <ChevronDown size={20} color="#94a3b8" />}
            </div>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div style={{ padding: '0 1.5rem 1.5rem 1.5rem', color: '#475569', lineHeight: '1.6' }}>
                            {faq.answer}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default FAQ;
