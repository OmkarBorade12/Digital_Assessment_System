module.exports = (sequelize, Sequelize) => {
    const Result = sequelize.define("results", {
        id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            primaryKey: true
        },
        studentId: {
            type: Sequelize.STRING
        },
        studentName: {
            type: Sequelize.STRING
        },
        examId: {
            type: Sequelize.STRING
        },
        examTitle: {
            type: Sequelize.STRING
        },
        score: {
            type: Sequelize.INTEGER
        },
        totalMarks: {
            type: Sequelize.INTEGER
        },
        answers: {
            type: Sequelize.JSON // Stores submitted answers
        },
        submittedAt: {
            type: Sequelize.DATE
        },
        status: {
            type: Sequelize.STRING,
            defaultValue: 'Pending Grading'
        }
    });

    return Result;
};
