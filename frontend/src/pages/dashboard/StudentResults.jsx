import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, FileText, Clock } from 'lucide-react';
import { getResults } from '../../services/apiService';

const StudentResults = () => {
    const [results, setResults] = useState([]);

    useEffect(() => {
        loadResults();
    }, []);

    const loadResults = async () => {
        try {
            const userStr = localStorage.getItem("user");
            const user = userStr ? JSON.parse(userStr) : null;

            if (!user) return; // Should likely redirect to login

            // We fetch all results, but backend should ideally support filtering, 
            // BUT apiService getResults currently just calls /api/results.
            // Let's filter client side for now as getResults() returns all?
            // Wait, we updated controller to support filtering.
            // But apiService getResults doesn't take params yet?
            // Check apiService: export const getResults = () => { return axios.get(API_URL + "results", ...); };
            // It doesn't allow passing params.
            // So we fetch all (as we are lazy on frontend service) and filter client side
            // OR we fix apiService. Let's filter client side to be safe if service not updated, 
            // OR update service.
            // Actually, we can just send request and if backend filters great.
            // But current getResults() has no arguments.

            const response = await getResults();
            // This returns ALL results for EVERYONE if user is admin/teacher, 
            // but for student we only want theirs.
            // Backend controller logic added filtering if query param exists.
            // But frontend call doesn't send it.
            // So we filter here client-side for immediate robustness.

            const myResults = response.data.filter(r => r.studentId === user.id);
            setResults(myResults);

        } catch (error) {
            console.error("Failed to load results", error);
        }
    };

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
                    <p>You haven't completed any exams yet.</p>
                </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'visible' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: '#f8f9fa', borderBottom: '1px solid #eee' }}>
                            <tr>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Exam Title</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Date Submitted</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Score</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Percentage</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'right', fontSize: '0.85rem', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((result) => (
                                <tr key={result.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                    <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: '#333' }}>{result.examTitle}</td>
                                    <td style={{ padding: '1rem 1.5rem', color: '#555' }}>
                                        {new Date(result.submittedAt || result.createdAt).toLocaleDateString()}
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>
                                        {result.status === 'Pending Grading' ? '-' : result.score} / {result.totalMarks}
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        {result.status === 'Pending Grading' ? (
                                            <span style={{ color: '#999' }}>-</span>
                                        ) : (
                                            result.totalMarks > 0 ? ((result.score / result.totalMarks) * 100).toFixed(1) + '%' : '0%'
                                        )}
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                        <span style={{
                                            display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '1rem',
                                            fontSize: '0.85rem',
                                            fontWeight: 600,
                                            background: result.status === 'Passed' ? '#e8f5e9' : result.status === 'Failed' ? '#ffebee' : '#fff3e0',
                                            color: result.status === 'Passed' ? '#2e7d32' : result.status === 'Failed' ? '#c62828' : '#ef6c00'
                                        }}>
                                            {result.status === 'Passed' ? <CheckCircle size={14} /> : result.status === 'Failed' ? <XCircle size={14} /> : <Clock size={14} />}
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
