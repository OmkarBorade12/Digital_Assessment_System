import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, BookOpen, Users, X } from 'lucide-react';
import { getClasses, createClass, updateClass, deleteClass } from '../../services/apiService';

const ClassManagement = () => {
    const [classes, setClasses] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [classToDelete, setClassToDelete] = useState(null);
    const [editingClass, setEditingClass] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        subjects: ['']
    });

    useEffect(() => {
        loadClasses();
    }, []);

    const loadClasses = async () => {
        try {
            const response = await getClasses();
            // Transform data if subjects come as comma-separated string
            const transformed = response.data.map(c => ({
                ...c,
                subjects: c.subject ? c.subject.split(',').map(s => s.trim()) : []
            }));
            setClasses(transformed);
        } catch (error) {
            console.error("Failed to load classes", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Filter out empty subjects
        const validSubjects = formData.subjects.filter(s => s.trim() !== '');

        if (validSubjects.length === 0) {
            alert('Please add at least one subject');
            return;
        }

        const subjectsString = validSubjects.join(', ');

        try {
            if (editingClass) {
                await updateClass(editingClass.id, {
                    name: formData.name,
                    description: formData.description,
                    subject: subjectsString
                });
            } else {
                await createClass(
                    formData.name,
                    subjectsString,
                    '', // Section is optional/not in form currently
                    formData.description
                );
            }
            loadClasses();
            resetForm();
        } catch (error) {
            console.error("Failed to save class", error);
            alert("Failed to save class");
        }
    };

    const handleEdit = (classItem) => {
        setEditingClass(classItem);
        setFormData({
            name: classItem.name,
            description: classItem.description,
            subjects: classItem.subjects && classItem.subjects.length > 0 ? classItem.subjects : ['']
        });
        setShowModal(true);
    };

    const handleDelete = (classId) => {
        setClassToDelete(classId);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (classToDelete) {
            try {
                await deleteClass(classToDelete);
                loadClasses();
                setShowDeleteModal(false);
                setClassToDelete(null);
            } catch (error) {
                console.error("Failed to delete class", error);
                alert("Failed to delete class");
            }
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            subjects: ['']
        });
        setEditingClass(null);
        setShowModal(false);
    };

    const addSubjectField = () => {
        setFormData({
            ...formData,
            subjects: [...formData.subjects, '']
        });
    };

    const removeSubjectField = (index) => {
        const newSubjects = formData.subjects.filter((_, i) => i !== index);
        setFormData({
            ...formData,
            subjects: newSubjects.length > 0 ? newSubjects : ['']
        });
    };

    const updateSubject = (index, value) => {
        const newSubjects = [...formData.subjects];
        newSubjects[index] = value;
        setFormData({
            ...formData,
            subjects: newSubjects
        });
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ color: '#1a237e', margin: 0 }}>Class Management</h2>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowModal(true)}
                    style={{
                        background: 'linear-gradient(135deg, #1a237e 0%, #0d47a1 100%)',
                        color: 'white',
                        border: 'none',
                        padding: '0.75rem 1.5rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontSize: '1rem',
                        fontWeight: '500'
                    }}
                >
                    <Plus size={20} />
                    Create Class
                </motion.button>
            </div>

            {classes.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem', color: '#757575' }}>
                    <BookOpen size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                    <p>No classes created yet. Create your first class!</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                    {classes.map((classItem) => (
                        <motion.div
                            key={classItem.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="card"
                            style={{
                                background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
                                border: '1px solid #e0e0e0',
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                        >
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                height: '4px',
                                background: 'linear-gradient(90deg, #1a237e, #0d47a1, #d4af37)'
                            }} />

                            <div style={{ padding: '1.5rem' }}>
                                <h3 style={{ color: '#1a237e', marginBottom: '0.5rem', fontSize: '1.25rem' }}>
                                    {classItem.name}
                                </h3>
                                <p style={{ color: '#666', marginBottom: '1rem', fontSize: '0.9rem' }}>
                                    {classItem.description}
                                </p>

                                <div style={{ marginBottom: '1rem' }}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        marginBottom: '0.5rem',
                                        color: '#1a237e',
                                        fontWeight: '500',
                                        fontSize: '0.9rem'
                                    }}>
                                        <BookOpen size={16} />
                                        Subjects:
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        {classItem.subjects && classItem.subjects.map((subject, idx) => (
                                            <span
                                                key={idx}
                                                style={{
                                                    background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                                                    color: '#0d47a1',
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '12px',
                                                    fontSize: '0.85rem',
                                                    fontWeight: '500'
                                                }}
                                            >
                                                {subject}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div style={{
                                    display: 'flex',
                                    gap: '1rem',
                                    marginBottom: '1rem',
                                    paddingTop: '1rem',
                                    borderTop: '1px solid #e0e0e0'
                                }}>
                                    <div style={{ flex: 1, textAlign: 'center' }}>
                                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1a237e' }}>
                                            {classItem.teachers ? classItem.teachers.length : 0}
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: '#666' }}>Teachers</div>
                                    </div>
                                    <div style={{ flex: 1, textAlign: 'center' }}>
                                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#d4af37' }}>
                                            {classItem.students ? classItem.students.length : 0}
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: '#666' }}>Students</div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => handleEdit(classItem)}
                                        style={{
                                            flex: 1,
                                            background: '#0d47a1',
                                            color: 'white',
                                            border: 'none',
                                            padding: '0.5rem',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '0.5rem',
                                            fontSize: '0.9rem'
                                        }}
                                    >
                                        <Edit2 size={16} />
                                        Edit
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => handleDelete(classItem.id)}
                                        style={{
                                            flex: 1,
                                            background: '#d32f2f',
                                            color: 'white',
                                            border: 'none',
                                            padding: '0.5rem',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '0.5rem',
                                            fontSize: '0.9rem'
                                        }}
                                    >
                                        <Trash2 size={16} />
                                        Delete
                                    </motion.button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Create/Edit Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: 'rgba(0, 0, 0, 0.5)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 1000,
                            padding: '1rem'
                        }}
                        onClick={resetForm}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                background: 'white',
                                borderRadius: '12px',
                                padding: '2rem',
                                maxWidth: '600px',
                                width: '100%',
                                maxHeight: '90vh',
                                overflowY: 'auto'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h3 style={{ color: '#1a237e', margin: 0 }}>
                                    {editingClass ? 'Edit Class' : 'Create New Class'}
                                </h3>
                                <button
                                    onClick={resetForm}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: '#666',
                                        padding: '0.5rem'
                                    }}
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#1a237e', fontWeight: '500' }}>
                                        Class Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                        placeholder="e.g., Grade 10 - Section A"
                                        style={{
                                            width: '100%',
                                            padding: '0.75rem',
                                            border: '1px solid #ddd',
                                            borderRadius: '8px',
                                            fontSize: '1rem'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#1a237e', fontWeight: '500' }}>
                                        Description
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Brief description of the class"
                                        rows={3}
                                        style={{
                                            width: '100%',
                                            padding: '0.75rem',
                                            border: '1px solid #ddd',
                                            borderRadius: '8px',
                                            fontSize: '1rem',
                                            resize: 'vertical'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#1a237e', fontWeight: '500' }}>
                                        Subjects *
                                    </label>
                                    {formData.subjects.map((subject, index) => (
                                        <div key={index} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                            <input
                                                type="text"
                                                value={subject}
                                                onChange={(e) => updateSubject(index, e.target.value)}
                                                placeholder={`Subject ${index + 1}`}
                                                style={{
                                                    flex: 1,
                                                    padding: '0.75rem',
                                                    border: '1px solid #ddd',
                                                    borderRadius: '8px',
                                                    fontSize: '1rem'
                                                }}
                                            />
                                            {formData.subjects.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeSubjectField(index)}
                                                    style={{
                                                        background: '#f44336',
                                                        color: 'white',
                                                        border: 'none',
                                                        padding: '0.75rem',
                                                        borderRadius: '8px',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <X size={20} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={addSubjectField}
                                        style={{
                                            background: '#e3f2fd',
                                            color: '#0d47a1',
                                            border: 'none',
                                            padding: '0.5rem 1rem',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            fontSize: '0.9rem',
                                            fontWeight: '500',
                                            marginTop: '0.5rem'
                                        }}
                                    >
                                        + Add Subject
                                    </button>
                                </div>

                                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        style={{
                                            flex: 1,
                                            background: '#e0e0e0',
                                            color: '#333',
                                            border: 'none',
                                            padding: '0.75rem',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontSize: '1rem',
                                            fontWeight: '500'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        style={{
                                            flex: 1,
                                            background: 'linear-gradient(135deg, #1a237e 0%, #0d47a1 100%)',
                                            color: 'white',
                                            border: 'none',
                                            padding: '0.75rem',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontSize: '1rem',
                                            fontWeight: '500'
                                        }}
                                    >
                                        {editingClass ? 'Update Class' : 'Create Class'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}

                {showDeleteModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: 'rgba(0, 0, 0, 0.5)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 1000,
                            padding: '1rem'
                        }}
                        onClick={() => setShowDeleteModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                background: 'white',
                                borderRadius: '12px',
                                padding: '2rem',
                                maxWidth: '400px',
                                width: '100%',
                                textAlign: 'center',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                            }}
                        >
                            <div style={{ marginBottom: '1rem', color: '#d32f2f', background: '#ffebee', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                                <Trash2 size={40} />
                            </div>
                            <h3 style={{ color: '#1a237e', marginBottom: '0.5rem', marginTop: 0 }}>Delete Class?</h3>
                            <p style={{ color: '#666', marginBottom: '2rem', lineHeight: 1.5 }}>
                                Are you sure you want to delete this class?<br />This action cannot be undone.
                            </p>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setShowDeleteModal(false)}
                                    style={{
                                        flex: 1,
                                        padding: '0.75rem',
                                        border: '1px solid #ddd',
                                        background: 'white',
                                        color: '#333',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontWeight: '600',
                                        fontSize: '1rem'
                                    }}
                                >
                                    Cancel
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={confirmDelete}
                                    style={{
                                        flex: 1,
                                        padding: '0.75rem',
                                        border: 'none',
                                        background: '#d32f2f',
                                        color: 'white',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontWeight: '600',
                                        fontSize: '1rem',
                                        boxShadow: '0 4px 6px rgba(211, 47, 47, 0.2)'
                                    }}
                                >
                                    Delete Class
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ClassManagement;
