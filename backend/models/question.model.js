module.exports = (sequelize, Sequelize) => {
    const Question = sequelize.define("questions", {
        id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            primaryKey: true
        },
        text: {
            type: Sequelize.TEXT
        },
        subject: {
            type: Sequelize.STRING
        },
        topic: {
            type: Sequelize.STRING
        },
        type: {
            type: Sequelize.STRING,
            defaultValue: 'multiple-choice'
        },
        options: {
            type: Sequelize.JSON // Stores array of strings
        },
        correctAnswer: {
            type: Sequelize.INTEGER // Index of correct option
        },
        difficulty: {
            type: Sequelize.ENUM('Easy', 'Medium', 'Hard')
        },
        marks: {
            type: Sequelize.INTEGER
        },
        createdBy: {
            type: Sequelize.STRING
        },
        examId: {
            type: Sequelize.UUID,
            allowNull: true
        }
    });

    return Question;
};
