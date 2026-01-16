import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, ChevronRight, ChevronLeft, CheckCircle, Play, FileText } from 'lucide-react';
import { getExams, getQuestions, saveResult, getStudentAvailableExams } from '../../utils/db';
import { useNavigate } from 'react-router-dom';

const Exam = () => {
    const [activeExams, setActiveExams] = useState([]);
    const [selectedExam, setSelectedExam] = useState(null); // The exam currently being taken
    const [examQuestions, setExamQuestions] = useState([]);

    // Exam Taking State
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0);
    const [score, setScore] = useState(0);

    const navigate = useNavigate();

    useEffect(() => {
        // Fetch exams that are active and available for student's enrolled classes
        const studentId = localStorage.getItem('userId');
        const studentRole = localStorage.getItem('userRole');

        if (studentRole === 'student') {
            // Get exams only for classes the student is enrolled in
            const availableExams = getStudentAvailableExams(studentId);
            const active = availableExams.filter(e => e.status === 'Active');
            setActiveExams(active);
        } else {
            // For non-students (shouldn't happen but fallback)
            const allExams = getExams();
            const active = allExams.filter(e => e.status === 'Active');
            setActiveExams(active);
        }
    }, []);

    // Timer Logic
    useEffect(() => {
        if (!selectedExam || submitted) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 0) {
                    handleSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [selectedExam, submitted]);


    const startExam = (exam) => {
        const allQuestions = getQuestions();
        // Filter questions that are in this exam's question list
        const questionsForExam = allQuestions.filter(q => exam.questions && exam.questions.includes(q.id));

        if (questionsForExam.length === 0) {
            alert("This exam has no questions configured yet.");
            return;
        }

        setExamQuestions(questionsForExam);
        setSelectedExam(exam);

        // Parse duration to seconds (assuming format "X mins" from creation)
        const durationMins = parseInt(exam.duration) || 60;
        setTimeLeft(durationMins * 60);

        setAnswers({});
        setCurrentQuestion(0);
        setSubmitted(false);
    };

    const handleAnswer = (answer) => {
        setAnswers({ ...answers, [currentQuestion]: answer });
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleSubmit = () => {
        // Don't auto-calculate score anymore - teacher will grade it
        setSubmitted(true);

        const result = {
            id: Date.now(),
            examId: selectedExam.id,
            examTitle: selectedExam.title,
            studentId: localStorage.getItem('userId'),
            studentName: localStorage.getItem('userName') || 'Student',
            date: new Date().toLocaleDateString(),
            submittedAt: new Date().toISOString(),
            answers: answers, // Store student's answers
            questions: examQuestions.map(q => ({
                id: q.id,
                text: q.text,
                type: q.type,
                marks: q.marks,
                options: q.options
            })),
            score: null, // Will be set by teacher
            totalMarks: selectedExam.totalMarks,
            status: 'Pending Grading', // Changed from auto-pass/fail
            gradedBy: null,
            gradedAt: null,
            feedback: null
        };
        saveResult(result);
    };

    if (selectedExam) {
        if (submitted) {
            return (
                <div className="card animate-fade-in" style={{ textAlign: 'center', padding: '4rem', maxWidth: '600px', margin: '2rem auto' }}>
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="text-primary"
                    >
                        <CheckCircle size={80} style={{ margin: '0 auto 1.5rem', display: 'block' }} color="#4caf50" />
                        <h1 style={{ color: '#1a237e' }}>Exam Submitted!</h1>
                        <p style={{ fontSize: '1.25rem', marginTop: '1rem', color: '#555' }}>Your answers have been submitted successfully.</p>

                        <div style={{ marginTop: '2rem', textAlign: 'left', background: '#f5f5f5', padding: '1.5rem', borderRadius: '0.5rem' }}>
                            <h3 style={{ marginBottom: '1rem', color: '#1a237e' }}>Submission Details</h3>
                            <p style={{ marginBottom: '0.5rem' }}><strong>Exam:</strong> {selectedExam.title}</p>
                            <p style={{ marginBottom: '0.5rem' }}><strong>Total Marks:</strong> {selectedExam.totalMarks}</p>
                            <p style={{ marginBottom: '0.5rem' }}><strong>Status:</strong> <span style={{ color: '#ff9800', fontWeight: 'bold' }}>⏳ Pending Grading</span></p>
                            <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '1rem', fontStyle: 'italic' }}>
                                Your teacher will review your answers and assign marks. You'll be able to see your score in the Results section once grading is complete.
                            </p>
                        </div>

                        <button className="btn btn-primary" style={{ marginTop: '2rem' }} onClick={() => setSelectedExam(null)}>Return to My Exams</button>
                    </motion.div>
                </div>
            );
        }

        const q = examQuestions[currentQuestion];
        const isMultipleChoice = q.type === 'Multiple Choice';
        const isShortAnswer = q.type === 'Short Answer';
        const isLongAnswer = q.type === 'Long Answer';

        // Use stored options for MCQ, or fallback for old questions
        const options = q.options || ["Option A", "Option B", "Option C", "Option D"];

        return (
            <div className="exam-wrapper animate-fade-in">
                <div className="exam-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                    <div>
                        <h2 style={{ color: '#1a237e', fontWeight: 700 }}>{selectedExam.title}</h2>
                        <p className="text-secondary" style={{ color: '#777' }}>Attempt all questions</p>
                    </div>
                    <div className="timer" style={{ background: '#ffe082', padding: '0.5rem 1rem', borderRadius: '0.5rem', height: 'fit-content', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ff6f00', fontWeight: 'bold' }}>
                        <Clock size={20} />
                        {formatTime(timeLeft)}
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                    <div className="question-card card" style={{ flex: 1, minWidth: '300px' }}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentQuestion}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <span style={{ fontSize: '0.9rem', color: '#999', textTransform: 'uppercase', letterSpacing: '1px' }}>Question {currentQuestion + 1} of {examQuestions.length}</span>
                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.75rem', background: '#f3e5f5', color: '#7b1fa2', padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: 600 }}>{q.type}</span>
                                        <span style={{ fontSize: '0.8rem', background: '#e3f2fd', color: '#1565c0', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{q.marks} Marks</span>
                                    </div>
                                </div>

                                <h3 style={{ fontSize: '1.5rem', margin: '1rem 0 2rem', lineHeight: '1.4', color: '#333' }}>{q.text}</h3>

                                {/* Multiple Choice Questions - Show Radio Buttons */}
                                {isMultipleChoice && (
                                    <div className="options-grid" style={{ display: 'grid', gap: '1rem' }}>
                                        {options.map((opt, idx) => (
                                            <div
                                                key={idx}
                                                onClick={() => handleAnswer(idx)}
                                                style={{
                                                    padding: '1.25rem',
                                                    textAlign: 'left',
                                                    background: answers[currentQuestion] === idx ? '#e8eaf6' : 'white',
                                                    border: answers[currentQuestion] === idx ? '2px solid #1a237e' : '1px solid #ddd',
                                                    borderRadius: '0.5rem',
                                                    fontSize: '1.1rem',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '1rem',
                                                    transition: 'all 0.2s'
                                                }}
                                            >
                                                <span style={{
                                                    width: '24px', height: '24px', borderRadius: '50%', border: '1px solid #999',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    background: answers[currentQuestion] === idx ? '#1a237e' : 'transparent',
                                                    color: answers[currentQuestion] === idx ? 'white' : 'transparent',
                                                    fontSize: '0.8rem', flexShrink: 0
                                                }}>{answers[currentQuestion] === idx && <div style={{ width: 8, height: 8, background: 'white', borderRadius: '50%' }}></div>}</span>
                                                {opt}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Short Answer Questions - Show Text Input */}
                                {isShortAnswer && (
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#666' }}>
                                            Your Answer:
                                        </label>
                                        <input
                                            type="text"
                                            className="input-field"
                                            value={answers[currentQuestion] || ''}
                                            onChange={(e) => handleAnswer(e.target.value)}
                                            placeholder="Type your answer here..."
                                            style={{
                                                width: '100%',
                                                padding: '1rem',
                                                fontSize: '1rem',
                                                border: '2px solid #ddd',
                                                borderRadius: '0.5rem',
                                                outline: 'none',
                                                transition: 'border-color 0.2s'
                                            }}
                                            onFocus={(e) => e.target.style.borderColor = '#1a237e'}
                                            onBlur={(e) => e.target.style.borderColor = '#ddd'}
                                        />
                                    </div>
                                )}

                                {/* Long Answer Questions - Show Textarea */}
                                {isLongAnswer && (
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#666' }}>
                                            Your Answer:
                                        </label>
                                        <textarea
                                            className="input-field"
                                            value={answers[currentQuestion] || ''}
                                            onChange={(e) => handleAnswer(e.target.value)}
                                            placeholder="Type your detailed answer here..."
                                            rows="8"
                                            style={{
                                                width: '100%',
                                                padding: '1rem',
                                                fontSize: '1rem',
                                                border: '2px solid #ddd',
                                                borderRadius: '0.5rem',
                                                outline: 'none',
                                                resize: 'vertical',
                                                minHeight: '150px',
                                                transition: 'border-color 0.2s',
                                                fontFamily: 'inherit'
                                            }}
                                            onFocus={(e) => e.target.style.borderColor = '#1a237e'}
                                            onBlur={(e) => e.target.style.borderColor = '#ddd'}
                                        />
                                        <p style={{ fontSize: '0.85rem', color: '#999', marginTop: '0.5rem' }}>
                                            Character count: {(answers[currentQuestion] || '').length}
                                        </p>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>

                        <div className="exam-footer" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
                            <button
                                className="btn"
                                disabled={currentQuestion === 0}
                                onClick={() => setCurrentQuestion(p => p - 1)}
                                style={{ opacity: currentQuestion === 0 ? 0.5 : 1, background: '#f5f5f5' }}
                            >
                                <ChevronLeft size={20} /> Previous
                            </button>

                            {currentQuestion < examQuestions.length - 1 ? (
                                <button className="btn btn-primary" onClick={() => setCurrentQuestion(p => p + 1)}>
                                    Next <ChevronRight size={20} />
                                </button>
                            ) : (
                                <button className="btn" style={{ background: '#4caf50', color: 'white' }} onClick={handleSubmit}>
                                    Submit Exam
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="question-nav card" style={{ width: '280px', height: 'fit-content' }}>
                        <h4 style={{ marginBottom: '1rem', color: '#1a237e' }}>Question Palette</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem' }}>
                            {examQuestions.map((q, i) => (
                                <button
                                    key={i}
                                    onClick={() => setCurrentQuestion(i)}
                                    style={{
                                        width: '100%', aspectRatio: '1',
                                        borderRadius: '0.3rem',
                                        border: 'none',
                                        background: answers[i] !== undefined ? '#1a237e' : i === currentQuestion ? '#ffb300' : '#f0f0f0',
                                        color: answers[i] !== undefined ? 'white' : i === currentQuestion ? '#1a1a1a' : '#333',
                                        fontWeight: 'bold',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Default View: List of Active Exams
    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#1a237e', marginBottom: '0.5rem' }}>My Exams</h2>
                <p style={{ color: '#757575' }}>View and take your scheduled examinations.</p>
            </div>

            {activeExams.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem', color: '#757575' }}>
                    <div style={{ background: '#fff3e0', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                        <FileText size={40} color="#ff9800" />
                    </div>
                    <h3>No Active Exams</h3>
                    <p>There are currently no exams available for you to take.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {activeExams.map(exam => (
                        <div key={exam.id} className="card" style={{ borderTop: '4px solid #1a237e', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <div>
                                <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#333', marginBottom: '0.5rem' }}>{exam.title}</h3>
                                <p style={{ color: '#1565c0', fontWeight: 600, fontSize: '0.9rem', marginBottom: '1rem' }}>{exam.course}</p>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem', color: '#666', fontSize: '0.9rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Clock size={16} /> {exam.duration} Minutes
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <FileText size={16} /> {exam.totalMarks} Marks
                                    </div>
                                </div>
                            </div>

                            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => startExam(exam)}>
                                Start Exam <Play size={16} style={{ marginLeft: '0.5rem' }} fill="currentColor" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Exam;
