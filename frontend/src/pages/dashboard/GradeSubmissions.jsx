import React, { useState, useEffect } from 'react';
import { FileText, User, Calendar, Award, Save, X, CheckCircle, Clock } from 'lucide-react';
import { getResults, getExams } from '../../utils/db';
import { useDataSync } from '../../utils/useCrossTabSync';

const GradeSubmissions = () => {
    const [submissions, setSubmissions] = useState([]);
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [scores, setScores] = useState({});
    const [feedback, setFeedback] = useState('');

    const refreshSubmissions = () => {
        const allResults = getResults();
        // Filter to show only pending submissions
        const pending = allResults.filter(r => r.status === 'Pending Grading');
        setSubmissions(pending);
    };

    useEffect(() => {
        refreshSubmissions();
    }, []);

    // Listen for changes from other tabs
    useDataSync(refreshSubmissions);

    const openGradingModal = (submission) => {
        setSelectedSubmission(submission);
        // Initialize scores for each question
        const initialScores = {};
        submission.questions?.forEach((q, index) => {
            initialScores[index] = 0;
        });
        setScores(initialScores);
        setFeedback('');
    };

    const handleScoreChange = (questionIndex, value) => {
        const question = selectedSubmission.questions[questionIndex];
        const maxMarks = parseInt(question.marks) || 0;
        const score = Math.min(Math.max(0, parseInt(value) || 0), maxMarks);
        setScores({ ...scores, [questionIndex]: score });
    };

    const handleSubmitGrading = () => {
        const totalScore = Object.values(scores).reduce((sum, score) => sum + score, 0);
        const totalMarks = selectedSubmission.totalMarks;
        const percentage = (totalScore / totalMarks) * 100;
        const status = percentage >= 40 ? 'Passed' : 'Failed';

        // Update the result
        const updatedResult = {
            ...selectedSubmission,
            score: totalScore,
            status: status,
            gradedBy: localStorage.getItem('userName'),
            gradedAt: new Date().toISOString(),
            feedback: feedback,
            questionScores: scores
        };

        // Save updated result
        const allResults = getResults();
        const index = allResults.findIndex(r => r.id === selectedSubmission.id);
        if (index >= 0) {
            allResults[index] = updatedResult;
            localStorage.setItem('results', JSON.stringify(allResults));

            // Broadcast the change
            import('../../utils/crossTabSync').then(({ broadcast }) => {
                broadcast('result-graded', { result: updatedResult });
            });
        }

        setSelectedSubmission(null);
        refreshSubmissions();
        alert('Grading submitted successfully!');
    };

    const getAnswerDisplay = (question, answer, questionIndex) => {
        if (question.type === 'Multiple Choice') {
            const options = question.options || [];
            const selectedOption = options[answer];
            return (
                <div>
                    <p style={{ fontWeight: 600, color: '#1a237e', marginBottom: '0.5rem' }}>
                        Selected: {selectedOption || 'No answer'}
                    </p>
                    <div style={{ fontSize: '0.9rem', color: '#666' }}>
                        <p><strong>All options:</strong></p>
                        <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                            {options.map((opt, idx) => (
                                <li key={idx} style={{
                                    color: idx === answer ? '#1a237e' : '#999',
                                    fontWeight: idx === answer ? 600 : 400
                                }}>
                                    {opt} {idx === answer && '✓'}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            );
        } else {
            return (
                <div style={{
                    background: '#f9f9f9',
                    padding: '1rem',
                    borderRadius: '0.5rem',
                    border: '1px solid #e0e0e0',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word'
                }}>
                    {answer || <span style={{ color: '#999', fontStyle: 'italic' }}>No answer provided</span>}
                </div>
            );
        }
    };

    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#1a237e', marginBottom: '0.5rem' }}>
                    Grade Submissions
                </h2>
                <p style={{ color: '#757575' }}>Review and grade student exam submissions.</p>
            </div>

            {submissions.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', color: '#757575' }}>
                    <div style={{ background: '#e3f2fd', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                        <FileText size={40} color="#1565c0" />
                    </div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a237e', marginBottom: '0.75rem' }}>
                        No Pending Submissions
                    </h3>
                    <p style={{ maxWidth: '400px', margin: '0 auto', lineHeight: 1.6 }}>
                        There are no exam submissions waiting for grading. Submissions will appear here once students complete their exams.
                    </p>
                </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'visible' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: '#f8f9fa', borderBottom: '1px solid #eee' }}>
                            <tr>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Student</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Exam</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Submitted</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Total Marks</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'right', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {submissions.map((submission) => (
                                <tr key={submission.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#e3f2fd', color: '#1565c0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.9rem' }}>
                                                {submission.studentName?.charAt(0) || 'S'}
                                            </div>
                                            <span style={{ fontWeight: 600, color: '#333' }}>{submission.studentName}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', color: '#555' }}>{submission.examTitle}</td>
                                    <td style={{ padding: '1rem 1.5rem', color: '#555', fontSize: '0.9rem' }}>
                                        {submission.date}
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: '#1a237e' }}>
                                        {submission.totalMarks}
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                        <button
                                            onClick={() => openGradingModal(submission)}
                                            className="btn btn-primary"
                                            style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
                                        >
                                            <Award size={16} style={{ marginRight: '0.5rem' }} />
                                            Grade
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Grading Modal */}
            {selectedSubmission && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '2rem' }}>
                    <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
                        <button
                            onClick={() => setSelectedSubmission(null)}
                            style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', cursor: 'pointer', color: '#757575', background: 'none', border: 'none', padding: '0.5rem' }}
                        >
                            <X size={24} />
                        </button>

                        <div style={{ marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a237e', marginBottom: '1rem' }}>
                                Grade Submission
                            </h2>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: '#f8f9fa', padding: '1rem', borderRadius: '0.5rem' }}>
                                <div>
                                    <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.25rem' }}>Student</p>
                                    <p style={{ fontWeight: 600, color: '#333' }}>{selectedSubmission.studentName}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.25rem' }}>Exam</p>
                                    <p style={{ fontWeight: 600, color: '#333' }}>{selectedSubmission.examTitle}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.25rem' }}>Submitted</p>
                                    <p style={{ fontWeight: 600, color: '#333' }}>{selectedSubmission.date}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.25rem' }}>Total Marks</p>
                                    <p style={{ fontWeight: 600, color: '#1a237e' }}>{selectedSubmission.totalMarks}</p>
                                </div>
                            </div>
                        </div>

                        {/* Questions and Answers */}
                        <div style={{ marginBottom: '2rem' }}>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#1a237e', marginBottom: '1.5rem' }}>
                                Student Answers
                            </h3>
                            {selectedSubmission.questions?.map((question, index) => (
                                <div key={index} style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f9f9f9', borderRadius: '0.75rem', border: '1px solid #e0e0e0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                                <span style={{ fontSize: '0.75rem', background: '#e3f2fd', color: '#1565c0', padding: '0.25rem 0.5rem', borderRadius: '4px', fontWeight: 600 }}>
                                                    Q{index + 1}
                                                </span>
                                                <span style={{ fontSize: '0.75rem', background: '#f3e5f5', color: '#7b1fa2', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                                                    {question.type}
                                                </span>
                                            </div>
                                            <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#333', marginBottom: '1rem' }}>
                                                {question.text}
                                            </p>
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#666', marginBottom: '0.5rem' }}>
                                            Student's Answer:
                                        </p>
                                        {getAnswerDisplay(question, selectedSubmission.answers[index], index)}
                                    </div>

                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e0e0e0' }}>
                                        <label style={{ fontWeight: 600, color: '#333', minWidth: '120px' }}>
                                            Marks ({question.marks} max):
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            max={question.marks}
                                            value={scores[index] || 0}
                                            onChange={(e) => handleScoreChange(index, e.target.value)}
                                            className="input-field"
                                            style={{ width: '100px', padding: '0.5rem', fontSize: '1rem', fontWeight: 600 }}
                                        />
                                        <span style={{ color: '#666', fontSize: '0.9rem' }}>
                                            / {question.marks}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Feedback */}
                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', fontWeight: 600, color: '#333', marginBottom: '0.5rem' }}>
                                Overall Feedback (Optional)
                            </label>
                            <textarea
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                className="input-field"
                                rows="4"
                                placeholder="Provide feedback to the student..."
                                style={{ width: '100%', resize: 'vertical' }}
                            />
                        </div>

                        {/* Total Score Display */}
                        <div style={{ background: '#e3f2fd', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1a237e' }}>
                                    Total Score:
                                </span>
                                <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a237e' }}>
                                    {Object.values(scores).reduce((sum, score) => sum + score, 0)} / {selectedSubmission.totalMarks}
                                </span>
                            </div>
                            <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#666' }}>
                                Percentage: {((Object.values(scores).reduce((sum, score) => sum + score, 0) / selectedSubmission.totalMarks) * 100).toFixed(1)}%
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => setSelectedSubmission(null)}
                                className="btn"
                                style={{ background: '#f5f5f5' }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmitGrading}
                                className="btn btn-primary"
                            >
                                <Save size={18} style={{ marginRight: '0.5rem' }} />
                                Submit Grading
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GradeSubmissions;
