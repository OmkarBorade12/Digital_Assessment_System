import axios from "axios";

const API_URL = "http://localhost:5000/api/";

const authHeader = () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.accessToken) {
        return { "x-access-token": user.accessToken };
    }
    return {};
};

export const login = (email, password) => {
    return axios
        .post(API_URL + "auth/login", {
            email,
            password,
        })
        .then((response) => {
            if (response.data.accessToken) {
                localStorage.setItem("user", JSON.stringify(response.data));
                // Keep keeping some data in local storage for now to avoid full UI break
                localStorage.setItem("currentUser", JSON.stringify(response.data));
                localStorage.setItem("userRole", response.data.role);
                localStorage.setItem("userName", response.data.name);
            }
            return response.data;
        });
};

export const register = (name, email, password, role, qualification) => {
    return axios.post(API_URL + "auth/register", {
        name,
        email,
        password,
        role,
        qualification
    });
};

export const getClasses = () => {
    return axios.get(API_URL + "classes", { headers: authHeader() });
};

export const createClass = (name, subject, section, description) => {
    return axios.post(API_URL + "classes", {
        name, subject, section, description
    }, { headers: authHeader() });
};

export const updateClass = (id, data) => {
    return axios.put(API_URL + "classes/" + id, data, { headers: authHeader() });
};

export const deleteClass = (id) => {
    return axios.delete(API_URL + "classes/" + id, { headers: authHeader() });
};

export const enrollInClass = (classId) => {
    return axios.post(API_URL + "classes/enroll", { classId }, { headers: authHeader() });
};

export const updateEnrollmentStatus = (classId, studentId, status) => {
    return axios.put(API_URL + "classes/enroll/status", { classId, studentId, status }, { headers: authHeader() });
};

export const leaveClass = (classId) => {
    return axios.post(API_URL + "classes/leave", { classId }, { headers: authHeader() });
};

export const joinClassAsTeacher = (classId) => {
    return axios.post(API_URL + "classes/join", { classId }, { headers: authHeader() });
};

export const updateTeacherStatus = (classId, teacherId, status) => {
    return axios.put(API_URL + "classes/teacher/status", { classId, teacherId, status }, { headers: authHeader() });
};

// User APIs
export const getUsers = (role) => {
    let url = API_URL + "users";
    if (role) url += `?role=${role}`;
    return axios.get(url, { headers: authHeader() });
};

export const getUserById = (id) => {
    return axios.get(API_URL + "users/" + id, { headers: authHeader() });
};

export const updateUser = (id, data) => {
    return axios.put(API_URL + "users/" + id, data, { headers: authHeader() });
};

export const deleteUser = (id) => {
    return axios.delete(API_URL + "users/" + id, { headers: authHeader() });
};

// Exam APIs
export const getExams = () => {
    return axios.get(API_URL + "exams", { headers: authHeader() });
};

export const createExam = (data) => {
    return axios.post(API_URL + "exams", data, { headers: authHeader() });
};

export const updateExam = (id, data) => {
    return axios.put(API_URL + "exams/" + id, data, { headers: authHeader() });
};

export const deleteExam = (id) => {
    return axios.delete(API_URL + "exams/" + id, { headers: authHeader() });
};

// Question APIs
export const getQuestions = () => {
    return axios.get(API_URL + "questions", { headers: authHeader() });
};

export const createQuestion = (data) => {
    return axios.post(API_URL + "questions", data, { headers: authHeader() });
};

export const updateQuestion = (id, data) => {
    return axios.put(API_URL + "questions/" + id, data, { headers: authHeader() });
};

export const deleteQuestion = (id) => {
    return axios.delete(API_URL + "questions/" + id, { headers: authHeader() });
};

// Result APIs
export const getResults = () => {
    return axios.get(API_URL + "results", { headers: authHeader() });
};

export const createResult = (data) => {
    return axios.post(API_URL + "results", data, { headers: authHeader() });
};

export const updateResult = (id, data) => {
    return axios.put(API_URL + "results/" + id, data, { headers: authHeader() });
};
