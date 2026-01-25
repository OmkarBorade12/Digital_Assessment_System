module.exports = (sequelize, Sequelize) => {
    const StudentClass = sequelize.define("student_classes", {
        status: {
            type: Sequelize.STRING,
            defaultValue: 'pending' // pending, active, approved, rejected, inactive
        }
    });

    return StudentClass;
};
