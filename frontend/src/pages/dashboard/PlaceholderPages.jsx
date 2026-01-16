import React from 'react';

export const Questions = () => (
    <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">Question Bank</h2>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <p className="text-gray-500">Manage your question bank here. Add, edit, or remove questions.</p>
        </div>
    </div>
);

export const ExamsList = () => (
    <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">Active Exams</h2>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <p className="text-gray-500">View and manage currently active exams.</p>
        </div>
    </div>
);

export const StudentsList = () => (
    <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">Enrolled Students</h2>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <p className="text-gray-500">List of students enrolled in your courses.</p>
        </div>
    </div>
);

export const Settings = () => (
    <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">Settings</h2>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <p className="text-gray-500">Configure your account and application settings.</p>
        </div>
    </div>
);

export const Results = () => (
    <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">My Results</h2>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <p className="text-gray-500">View your exam results and performance history.</p>
        </div>
    </div>
);

export const Profile = () => (
    <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">My Profile</h2>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <p className="text-gray-500">Manage your personal information and preferences.</p>
        </div>
    </div>
);
