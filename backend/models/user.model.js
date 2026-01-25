module.exports = (sequelize, Sequelize) => {
    const User = sequelize.define("users", {
        id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            primaryKey: true
        },
        name: {
            type: Sequelize.STRING
        },
        email: {
            type: Sequelize.STRING,
            unique: true
        },
        password: {
            type: Sequelize.STRING
        },
        role: {
            type: Sequelize.ENUM('admin', 'teacher', 'student'),
            defaultValue: 'student'
        },
        status: {
            type: Sequelize.ENUM('active', 'pending', 'inactive'),
            defaultValue: 'active'
        },
        qualification: {
            type: Sequelize.STRING
        }
    });

    return User;
};
