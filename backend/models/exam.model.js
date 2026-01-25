module.exports = (sequelize, Sequelize) => {
    const Exam = sequelize.define("exams", {
        id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            primaryKey: true
        },
        title: {
            type: Sequelize.STRING
        },
        subject: {
            type: Sequelize.STRING
        },
        classId: {
            type: Sequelize.STRING // Can be UUID if class uses UUID
        },
        date: {
            type: Sequelize.STRING // Keeping as string YYYY-MM-DD for simplicity matching frontend
        },
        startTime: {
            type: Sequelize.STRING
        },
        endTime: {
            type: Sequelize.STRING
        },
        duration: {
            type: Sequelize.INTEGER
        },
        totalMarks: {
            type: Sequelize.INTEGER
        },
        passingMarks: {
            type: Sequelize.INTEGER
        },
        description: {
            type: Sequelize.TEXT
        },
        status: {
            type: Sequelize.ENUM('Scheduled', 'Active', 'Completed', 'Inactive'),
            defaultValue: 'Scheduled'
        },
        createdBy: {
            type: Sequelize.STRING
        }
    });

    return Exam;
};
