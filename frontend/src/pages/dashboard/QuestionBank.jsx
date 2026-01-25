import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Edit2, Trash2, X, FileQuestion } from 'lucide-react';
import { ConfirmModal } from '../../components/Modals';
import { getQuestions, createQuestion, updateQuestion, deleteQuestion, getClasses } from '../../services/apiService';

const QuestionBank = () => {
    const [questions, setQuestions] = useState([]);
    const [availableSubjects, setAvailableSubjects] = useState([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [questionsRes, classesRes] = await Promise.all([
                getQuestions(),
                getClasses()
            ]);

            setQuestions(questionsRes.data);

            // Get all unique subjects from all classes
            const classes = classesRes.data;
            const subjects = new Set();
            classes.forEach(cls => {
                if (cls.subject) {
                    // Split by comma if multiple subjects are stored in string
                    cls.subject.split(',').forEach(s => subjects.add(s.trim()));
                }
            });
            setAvailableSubjects(Array.from(subjects));

        } catch (error) {
            console.error("Failed to load question bank data", error);
        }
    };

    const [searchTerm, setSearchTerm] = useState("");
    const [filterSubject, setFilterSubject] = useState("All");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [questionToDelete, setQuestionToDelete] = useState(null);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [formData, setFormData] = useState({
        text: '',
        type: 'Multiple Choice',
        subject: '',
        difficulty: 'Easy',
        marks: 1,
        options: ['', '', '', ''],
        correctAnswer: 0
    });

    const handleDelete = (id) => {
        setQuestionToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (questionToDelete) {
            try {
                await deleteQuestion(questionToDelete);
                loadData(); // Refresh list
                setQuestionToDelete(null);
                setIsDeleteModalOpen(false);
            } catch (error) {
                console.error("Failed to delete question", error);
                alert("Failed to delete question.");
            }
        }
    };

    const handleEdit = (question) => {
        setEditingQuestion(question);
        // Ensure options array exists/is parsed
        let options = question.options || ['', '', '', ''];
        if (typeof options === 'string') {
            try {
                options = JSON.parse(options);
            } catch (e) {
                options = ['', '', '', ''];
            }
        }

        const questionData = {
            ...question,
            options: options,
            correctAnswer: question.correctAnswer !== undefined ? question.correctAnswer : 0
        };
        setFormData(questionData);
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setEditingQuestion(null);
        setFormData({
            text: '',
            type: 'Multiple Choice',
            subject: availableSubjects[0] || '',
            difficulty: 'Easy',
            marks: 1,
            options: ['', '', '', ''],
            correctAnswer: 0
        });
        setIsModalOpen(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();

        // Validate MCQ has options filled
        if (formData.type === 'Multiple Choice') {
            const hasEmptyOptions = formData.options.some(opt => !opt.trim());
            if (hasEmptyOptions) {
                alert('Please fill all options for Multiple Choice questions');
                return;
            }
        }

        const payload = {
            ...formData,
            options: formData.options // Backend handles JSON transformation if model sets it, or we send logic
        };

        try {
            if (editingQuestion) {
                await updateQuestion(editingQuestion.id, payload);
            } else {
                await createQuestion(payload);
            }
            loadData();
            setIsModalOpen(false);
        } catch (error) {
            console.error("Failed to save question", error);
            alert("Failed to save question.");
        }
    };

    const handleOptionChange = (index, value) => {
        const newOptions = [...formData.options];
        newOptions[index] = value;
        setFormData({ ...formData, options: newOptions });
    };

    const filteredQuestions = questions.filter(q =>
        q.text.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (filterSubject === "All" || q.subject === filterSubject)
    );

    return (
        <div className="animate-fade-in relative">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#1a237e', marginBottom: '0.5rem' }}>Question Bank</h2>
                    <p style={{ color: '#757575' }}>Manage and organize your examination questions.</p>
                </div>
                <button className="btn btn-primary" onClick={handleAdd}>
                    <Plus size={20} style={{ marginRight: '0.5rem' }} />
                    Add Question
                </button>
            </div>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <div className="input-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '300px' }}>
                        <Search size={20} color="#9aa0a6" />
                        <input
                            type="text"
                            placeholder="Search questions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%' }}
                        />
                    </div>
                    <div className="input-field" style={{ width: 'auto', minWidth: '200px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Filter size={20} color="#9aa0a6" />
                        <select
                            value={filterSubject}
                            onChange={(e) => setFilterSubject(e.target.value)}
                            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', cursor: 'pointer' }}
                        >
                            <option value="All">All Subjects</option>
                            {availableSubjects.map(subject => (
                                <option key={subject} value={subject}>{subject}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {questions.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', color: '#757575', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
                    <div style={{ background: '#fff3e0', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                        <FileQuestion size={40} color="#ef6c00" />
                    </div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a237e', marginBottom: '0.75rem' }}>Question Bank Empty</h3>
                    <p style={{ marginBottom: '2rem', maxWidth: '400px', lineHeight: 1.6 }}>Start building your question repository. Questions added here can be used in future exams.</p>
                    <button className="btn btn-primary" onClick={handleAdd}>
                        <Plus size={20} style={{ marginRight: '0.5rem' }} /> Add First Question
                    </button>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {filteredQuestions.length > 0 ? (
                        filteredQuestions.map((q) => {
                            // Parse options if needed for display
                            let displayOptions = q.options;
                            if (typeof displayOptions === 'string') {
                                try { displayOptions = JSON.parse(displayOptions); } catch (e) { displayOptions = []; }
                            }
                            // Default fallback
                            if (!Array.isArray(displayOptions)) displayOptions = [];

                            return (
                                <div key={q.id} className="card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', transition: 'all 0.2s' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                                            <span style={{ padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600, background: '#e3f2fd', color: '#1565c0' }}>
                                                {q.subject}
                                            </span>
                                            <span style={{
                                                padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600, ...((diff) => {
                                                    if (diff === 'Easy') return { background: '#e8f5e9', color: '#2e7d32' };
                                                    if (diff === 'Medium') return { background: '#fff8e1', color: '#f57f17' };
                                                    return { background: '#ffebee', color: '#c62828' };
                                                })(q.difficulty)
                                            }}>
                                                {q.difficulty}
                                            </span>
                                            <span style={{ padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600, background: '#f5f5f5', color: '#616161' }}>
                                                {q.marks} Marks
                                            </span>
                                            <span style={{ padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600, background: '#f3e5f5', color: '#7b1fa2' }}>
                                                {q.type}
                                            </span>
                                        </div>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#333', marginBottom: '0.5rem' }}>{q.text}</h3>
                                        {q.type === 'Multiple Choice' && displayOptions.length > 0 && (
                                            <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#666' }}>
                                                <strong>Options:</strong> {displayOptions.join(', ')}
                                                {q.correctAnswer !== undefined && displayOptions[q.correctAnswer] && (
                                                    <span style={{ marginLeft: '1rem', color: '#2e7d32', fontWeight: 600 }}>
                                                        ✓ Correct: {displayOptions[q.correctAnswer]}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem' }}>
                                        <button
                                            onClick={() => handleEdit(q)}
                                            style={{ padding: '0.5rem', borderRadius: '0.5rem', background: '#f5f5f5', color: '#333', cursor: 'pointer' }}
                                            title="Edit"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(q.id)}
                                            style={{ padding: '0.5rem', borderRadius: '0.5rem', background: '#ffebee', color: '#c62828', cursor: 'pointer' }}
                                            title="Delete"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div style={{ padding: '3rem', textAlign: 'center', color: '#888', background: '#f9f9f9', borderRadius: '0.5rem' }}>
                            No questions found matching criteria
                        </div>
                    )}
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '600px', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
                        <button
                            onClick={() => setIsModalOpen(false)}
                            style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', cursor: 'pointer', color: '#757575', background: 'none', border: 'none' }}
                        >
                            <X size={20} />
                        </button>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a237e', marginBottom: '1.5rem' }}>
                            {editingQuestion ? 'Edit Question' : 'Add New Question'}
                        </h3>

                        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Question Text *</label>
                                <textarea
                                    className="input-field"
                                    rows="3"
                                    value={formData.text}
                                    onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                                    required
                                    placeholder="Enter your question here..."
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Subject *</label>
                                    <select
                                        className="input-field"
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        required
                                    >
                                        {availableSubjects.length === 0 ? (
                                            <option value="">No subjects available</option>
                                        ) : (
                                            availableSubjects.map(subject => (
                                                <option key={subject} value={subject}>{subject}</option>
                                            ))
                                        )}
                                    </select>
                                    {availableSubjects.length === 0 && (
                                        <p style={{ fontSize: '0.75rem', color: '#f57f17', marginTop: '0.25rem' }}>
                                            Please create classes with subjects first
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Type *</label>
                                    <select
                                        className="input-field"
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="Multiple Choice">Multiple Choice</option>
                                        <option value="Short Answer">Short Answer</option>
                                        <option value="Long Answer">Long Answer</option>
                                    </select>
                                </div>
                            </div>

                            {/* Multiple Choice Options */}
                            {formData.type === 'Multiple Choice' && (
                                <div style={{ background: '#f5f5f5', padding: '1rem', borderRadius: '0.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600, color: '#1a237e' }}>
                                        Answer Options *
                                    </label>
                                    {formData.options.map((option, index) => (
                                        <div key={index} style={{ marginBottom: '0.75rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <input
                                                    type="radio"
                                                    name="correctAnswer"
                                                    checked={formData.correctAnswer === index}
                                                    onChange={() => setFormData({ ...formData, correctAnswer: index })}
                                                    style={{ cursor: 'pointer' }}
                                                    title="Mark as correct answer"
                                                />
                                                <input
                                                    type="text"
                                                    className="input-field"
                                                    value={option}
                                                    onChange={(e) => handleOptionChange(index, e.target.value)}
                                                    placeholder={`Option ${index + 1}`}
                                                    required
                                                    style={{ flex: 1 }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                    <p style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.5rem' }}>
                                        ✓ Select the radio button next to the correct answer
                                    </p>
                                </div>
                            )}

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Difficulty</label>
                                    <select
                                        className="input-field"
                                        value={formData.difficulty}
                                        onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                                    >
                                        <option value="Easy">Easy</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Hard">Hard</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Marks</label>
                                    <input
                                        type="number"
                                        className="input-field"
                                        value={formData.marks}
                                        onChange={(e) => setFormData({ ...formData, marks: parseInt(e.target.value) })}
                                        min="1"
                                    />
                                </div>
                            </div>

                            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="btn" style={{ background: '#f5f5f5' }}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Save Question</button>
                            </div>
                        </form>
                    </div>
                </div >
            )}

            <ConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setQuestionToDelete(null);
                }}
                onConfirm={confirmDelete}
                title="Delete Question"
                message="Are you sure you want to delete this question? This action cannot be undone."
                type="danger"
                confirmText="Delete"
            />
        </div>
    );
};

export default QuestionBank;
