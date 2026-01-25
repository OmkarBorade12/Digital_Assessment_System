module.exports = (sequelize, Sequelize) => {
    const TeacherClass = sequelize.define("teacher_classes", {
        status: {
            type: Sequelize.STRING,
            defaultValue: 'pending' // pending, approved, rejected, active, inactive
        }
    });

    return TeacherClass;
};
