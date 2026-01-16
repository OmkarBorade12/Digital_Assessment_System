import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, FileText } from 'lucide-react';
import { getResults } from '../../utils/db';

const StudentResults = () => {
    const [results, setResults] = useState([]);

    useEffect(() => {
        // In a real app, filter by current student ID
        const allResults = getResults();
        setResults(allResults); // For now show all results stored in browser
    }, []);

    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#1a237e', marginBottom: '0.5rem' }}>My Results</h2>
                <p style={{ color: '#757575' }}>View your performance history and exam scores.</p>
            </div>

            {results.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem', color: '#757575' }}>
                    <div style={{ background: '#e8eaf6', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                        <FileText size={40} color="#1a237e" />
                    </div>
                    <h3>No Results Yet</h3>
                    <p>You haven't completed any exams anywhere.</p>
                </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: '#f8f9fa', borderBottom: '1px solid #eee' }}>
                            <tr>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Exam Title</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Date</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Score</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Percentage</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'right', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((result) => (
                                <tr key={result.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                    <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: '#333' }}>{result.examTitle}</td>
                                    <td style={{ padding: '1rem 1.5rem', color: '#555' }}>{result.date}</td>
                                    <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>{result.score} / {result.totalMarks}</td>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        {result.totalMarks > 0 ? ((result.score / result.totalMarks) * 100).toFixed(0) : 0}%
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                        <span style={{
                                            display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '1rem',
                                            fontSize: '0.85rem',
                                            fontWeight: 600,
                                            background: result.status === 'Passed' ? '#e8f5e9' : '#ffebee',
                                            color: result.status === 'Passed' ? '#2e7d32' : '#c62828'
                                        }}>
                                            {result.status === 'Passed' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                                            {result.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default StudentResults;
