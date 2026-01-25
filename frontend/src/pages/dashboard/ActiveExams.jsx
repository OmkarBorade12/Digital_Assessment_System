import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, MoreHorizontal, ArrowRight, Plus, X, Save, Edit } from 'lucide-react';
import { getExams, createExam, updateExam, getQuestions, getClasses } from '../../services/apiService';

const ActiveExams = () => {
    const [exams, setExams] = useState([]);
    const [availableQuestions, setAvailableQuestions] = useState([]);
    const [teacherClasses, setTeacherClasses] = useState([]);
    const [selectedClassSubjects, setSelectedClassSubjects] = useState([]);

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [selectedExam, setSelectedExam] = useState(null);
    const [newExam, setNewExam] = useState({
        title: '',
        course: '',
        classId: '',
        className: '',
        subject: '',
        date: '',
        startTime: '',
        endTime: '',
        duration: '',
        totalMarks: 0,
        questions: []
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [examsRes, questionsRes, classesRes] = await Promise.all([
                getExams(),
                getQuestions(),
                getClasses()
            ]);

            const allExams = examsRes.data;
            const allQuestions = questionsRes.data;
            const allClasses = classesRes.data;

            // Filter classes for current teacher
            const userStr = localStorage.getItem("user");
            const user = userStr ? JSON.parse(userStr) : null;
            const userId = user?.id;

            const myClasses = allClasses.filter(cls =>
                cls.teachers?.some(t => t.id === userId)
            );

            // Filter exams created by this teacher (or just show all active ones?)
            // Usually teacher wants to see exams they created or for their classes.
            // Let's filter by their classes.
            const myClassIds = myClasses.map(c => c.id);
            const myExams = allExams.filter(e => myClassIds.includes(e.classId));

            setExams(myExams);
            setAvailableQuestions(allQuestions);
            setTeacherClasses(myClasses);
        } catch (error) {
            console.error("Error loading data:", error);
        }
    };

    // Update duration and total marks when start/end times or questions change
    useEffect(() => {
        if (newExam.startTime && newExam.endTime) {
            const start = new Date(`2000-01-01T${newExam.startTime}`);
            const end = new Date(`2000-01-01T${newExam.endTime}`);
            const diff = (end - start) / 60000; // minutes
            // Store as absolute number for compatibility with backend Integer
            setNewExam(prev => ({ ...prev, duration: diff > 0 ? diff : 0 }));
        }
    }, [newExam.startTime, newExam.endTime]);

    useEffect(() => {
        const total = newExam.questions.reduce((sum, qId) => {
            const q = availableQuestions.find(aq => aq.id === qId);
            return sum + (q ? q.marks : 0);
        }, 0);
        setNewExam(prev => ({ ...prev, totalMarks: total }));
    }, [newExam.questions, availableQuestions]);


    const handleCreateExam = async (e) => {
        e.preventDefault();

        if (!newExam.classId) {
            alert('Please select a class');
            return;
        }

        if (!newExam.subject) {
            alert('Please select a subject');
            return;
        }

        const userStr = localStorage.getItem("user");
        const user = userStr ? JSON.parse(userStr) : null;

        const payload = {
            ...newExam,
            duration: newExam.duration || 0, // Ensure numeric
            time: `${newExam.startTime} - ${newExam.endTime}`, // For frontend display compatibility
            status: 'Active', // Default to Active for now
            createdBy: user?.name,
            enrolled: 0 // Will be updated by enrolled students count if needed
        };

        try {
            if (isEditMode) {
                await updateExam(newExam.id, payload);
            } else {
                await createExam(payload);
            }
            loadData();
            handleCloseModal();
        } catch (error) {
            console.error("Error saving exam:", error);
            // alert("Failed to save exam.");
            // Improve error feedback
            alert(`Failed to save exam. Status: ${error.response?.status}. ${error.response?.data?.message || ''}`);
        }
    };

    const handleCloseModal = () => {
        setIsCreateModalOpen(false);
        setIsEditMode(false);
        setNewExam({ title: '', course: '', classId: '', className: '', subject: '', date: '', startTime: '', endTime: '', duration: '', totalMarks: 0, questions: [] });
        setSelectedClassSubjects([]);
    };

    const toggleQuestion = (questionId) => {
        setNewExam(prev => {
            const currentQuestions = prev.questions.includes(questionId)
                ? prev.questions.filter(id => id !== questionId)
                : [...prev.questions, questionId];
            return { ...prev, questions: currentQuestions };
        });
    };

    const openViewModal = (exam) => {
        setSelectedExam(exam);
        setIsViewModalOpen(true);
    };

    const openEditModal = (exam) => {
        // Pre-fill the form with exam data
        const selectedClass = teacherClasses.find(c => c.id === exam.classId);
        setSelectedClassSubjects(selectedClass ? (selectedClass.subject ? selectedClass.subject.split(',') : (selectedClass.subjects || [])) : []);

        // Assuming questions are populated in exam (if includes worked). 
        // If not, we might need exam.questions to be array of IDs.
        // Our controller create method assigns questions. But findAll includes question ONJECTS.
        // So exam.questions is array of objects. We need IDs.
        const questionIds = exam.questions ? exam.questions.map(q => q.id) : [];

        setNewExam({
            id: exam.id,
            title: exam.title,
            course: exam.course || '',
            classId: exam.classId || '',
            className: selectedClass?.name || '',
            subject: exam.subject || '',
            date: exam.date,
            startTime: exam.startTime || (exam.time ? exam.time.split(' - ')[0] : ''),
            endTime: exam.endTime || (exam.time ? exam.time.split(' - ')[1] : ''),
            duration: exam.duration,
            totalMarks: exam.totalMarks,
            questions: questionIds,
            status: exam.status,
            enrolled: exam.enrolled || 0
        });

        setIsEditMode(true);
        setIsViewModalOpen(false);
        setIsCreateModalOpen(true);
    };

    return (
        <div className="animate-fade-in relative">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#1a237e', marginBottom: '0.5rem' }}>Active Exams</h2>
                    <p style={{ color: '#757575' }}>Monitor ongoing and upcoming examinations.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsCreateModalOpen(true)}>
                    <Plus size={20} style={{ marginRight: '0.5rem' }} /> Create New Exam
                </button>
            </div>

            {exams.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', color: '#757575', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
                    <div style={{ background: '#e3f2fd', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                        <Calendar size={40} color="#1565c0" />
                    </div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a237e', marginBottom: '0.75rem' }}>No Active Exams</h3>
                    <p style={{ marginBottom: '2rem', maxWidth: '400px', lineHeight: 1.6 }}>There are currently no active exams for your classes.</p>
                    <button className="btn btn-primary" onClick={() => setIsCreateModalOpen(true)}>
                        <Plus size={20} style={{ marginRight: '0.5rem' }} /> Create First Exam
                    </button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
                    {exams.map(exam => (
                        <div key={exam.id} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative', borderTop: `4px solid ${exam.status === 'Active' ? '#4caf50' : '#1a237e'}` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <span style={{
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '1rem',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    background: exam.status === 'Active' ? '#e8f5e9' : '#e3f2fd',
                                    color: exam.status === 'Active' ? '#2e7d32' : '#1565c0'
                                }}>
                                    {exam.status}
                                </span>
                                {/* <button style={{ color: '#bdbdbd' }}><MoreHorizontal size={20} /></button> */}
                            </div>

                            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#333', marginBottom: '0.25rem' }}>{exam.title}</h3>
                            <p style={{ color: '#757575', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{exam.class?.name || 'Class'}</p>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#616161', fontSize: '0.9rem' }}>
                                    <Calendar size={16} color="#1a237e" />
                                    <span>{exam.date} • {exam.startTime}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#616161', fontSize: '0.9rem' }}>
                                    <Clock size={16} color="#ffa000" />
                                    <span>Duration: {exam.duration} mins</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#616161', fontSize: '0.9rem' }}>
                                    <Users size={16} color="#0091ea" />
                                    <span>Enrolled: {exam.class?.students?.length || 0}</span>
                                </div>
                            </div>

                            <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 600, color: '#333' }}>Total Marks: {exam.totalMarks}</span>
                                <button
                                    onClick={() => openViewModal(exam)}
                                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#1a237e', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', background: 'none', border: 'none' }}
                                >
                                    View Details <ArrowRight size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Exam Modal */}
            {isCreateModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '700px', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
                        <button
                            onClick={handleCloseModal}
                            style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', cursor: 'pointer', color: '#757575', background: 'none', border: 'none' }}
                        >
                            <X size={20} />
                        </button>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a237e', marginBottom: '1.5rem' }}>
                            {isEditMode ? 'Edit Exam' : 'Create New Exam'}
                        </h3>

                        <form onSubmit={handleCreateExam} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Exam Title</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={newExam.title}
                                    onChange={(e) => setNewExam({ ...newExam, title: e.target.value })}
                                    required
                                    placeholder="e.g. Final Semester Assessment"
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Select Class *</label>
                                <select
                                    className="input-field"
                                    value={newExam.classId}
                                    onChange={(e) => {
                                        const selectedClass = teacherClasses.find(c => c.id === e.target.value);
                                        setNewExam({
                                            ...newExam,
                                            classId: e.target.value,
                                            className: selectedClass ? selectedClass.name : '',
                                            subject: '' // Reset subject when class changes
                                        });
                                        const subjs = selectedClass ? (selectedClass.subject ? selectedClass.subject.split(',') : (selectedClass.subjects || [])) : [];
                                        setSelectedClassSubjects(subjs);
                                    }}
                                    required
                                    style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd', width: '100%' }}
                                >
                                    <option value="">-- Select a Class --</option>
                                    {teacherClasses.map(cls => (
                                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Select Subject *</label>
                                <select
                                    className="input-field"
                                    value={newExam.subject}
                                    onChange={(e) => setNewExam({ ...newExam, subject: e.target.value })}
                                    required
                                    disabled={!newExam.classId}
                                    style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd', background: !newExam.classId ? '#f5f5f5' : 'white', width: '100%' }}
                                >
                                    <option value="">-- Select a Subject --</option>
                                    {selectedClassSubjects.map((subject, idx) => (
                                        <option key={idx} value={subject}>{subject}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Date</label>
                                    <input
                                        type="date"
                                        className="input-field"
                                        value={newExam.date}
                                        onChange={(e) => setNewExam({ ...newExam, date: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Start Time</label>
                                    <input
                                        type="time"
                                        className="input-field"
                                        value={newExam.startTime}
                                        onChange={(e) => setNewExam({ ...newExam, startTime: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>End Time</label>
                                    <input
                                        type="time"
                                        className="input-field"
                                        value={newExam.endTime}
                                        onChange={(e) => setNewExam({ ...newExam, endTime: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Duration</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        value={newExam.duration ? `${newExam.duration} mins` : ''}
                                        readOnly
                                        style={{ background: '#f5f5f5' }}
                                        placeholder="Calculated automatically"
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Total Marks</label>
                                    <input
                                        type="number"
                                        className="input-field"
                                        value={newExam.totalMarks}
                                        readOnly
                                        style={{ background: '#f5f5f5' }}
                                        placeholder="Based on selected questions"
                                    />
                                </div>
                            </div>

                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Select Questions ({newExam.questions.length} selected)</label>
                                <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #e0e0e0', borderRadius: '0.5rem', padding: '0.5rem' }}>
                                    {availableQuestions.length === 0 ? (
                                        <p style={{ color: '#999', textAlign: 'center', padding: '1rem' }}>No questions available in Question Bank.</p>
                                    ) : (
                                        availableQuestions.map(q => (
                                            <div key={q.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderBottom: '1px solid #f5f5f5' }}>
                                                <input
                                                    type="checkbox"
                                                    id={`q-${q.id}`}
                                                    checked={newExam.questions.includes(q.id)}
                                                    onChange={() => toggleQuestion(q.id)}
                                                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                                                />
                                                <label htmlFor={`q-${q.id}`} style={{ cursor: 'pointer', flex: 1, fontSize: '0.9rem', color: '#333' }}>
                                                    <span style={{ fontWeight: 600 }}>[{q.marks} marks]</span> {q.text} <span style={{ color: '#757575' }}>({q.subject})</span>
                                                </label>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="btn"
                                    style={{ background: '#f5f5f5' }}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    <Save size={18} style={{ marginRight: '0.5rem' }} />
                                    {isEditMode ? 'Update Exam' : 'Create Exam'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View Details Modal */}
            {isViewModalOpen && selectedExam && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '500px', position: 'relative' }}>
                        <button
                            onClick={() => setIsViewModalOpen(false)}
                            style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', cursor: 'pointer', color: '#757575', background: 'none', border: 'none' }}
                        >
                            <X size={20} />
                        </button>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <span style={{
                                padding: '0.25rem 0.75rem',
                                borderRadius: '1rem',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                background: selectedExam.status === 'Active' ? '#e8f5e9' : '#e3f2fd',
                                color: selectedExam.status === 'Active' ? '#2e7d32' : '#1565c0',
                                marginBottom: '0.5rem',
                                display: 'inline-block'
                            }}>
                                {selectedExam.status}
                            </span>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a237e', lineHeight: 1.2 }}>{selectedExam.title}</h3>
                            <p style={{ color: '#757575', fontSize: '1rem' }}>{selectedExam.class?.name || 'Class'}</p>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                            <div>
                                <p style={{ fontSize: '0.85rem', color: '#999', marginBottom: '0.25rem' }}>Date & Time</p>
                                <p style={{ fontWeight: 600, color: '#333' }}>{selectedExam.date}<br />{selectedExam.startTime || selectedExam.time}</p>
                            </div>
                            <div>
                                <p style={{ fontSize: '0.85rem', color: '#999', marginBottom: '0.25rem' }}>Duration</p>
                                <p style={{ fontWeight: 600, color: '#333' }}>{selectedExam.duration} mins</p>
                            </div>
                            <div>
                                <p style={{ fontSize: '0.85rem', color: '#999', marginBottom: '0.25rem' }}>Enrolled Students</p>
                                <p style={{ fontWeight: 600, color: '#333' }}>{selectedExam.class?.students?.length || 0}</p>
                            </div>
                            <div>
                                <p style={{ fontSize: '0.85rem', color: '#999', marginBottom: '0.25rem' }}>Total Marks</p>
                                <p style={{ fontWeight: 600, color: '#333' }}>{selectedExam.totalMarks}</p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            {/* Edit not fully implemented for deep objects, simplistic for now */}
                            <button
                                className="btn btn-primary"
                                style={{ flex: 1 }}
                                onClick={() => openEditModal(selectedExam)}
                            >
                                <Edit size={18} style={{ marginRight: '0.5rem' }} />
                                Edit Details
                            </button>
                            <button
                                className="btn btn-secondary"
                                style={{ flex: 1 }}
                                onClick={() => setIsViewModalOpen(false)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ActiveExams;
