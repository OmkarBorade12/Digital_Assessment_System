module.exports = (sequelize, Sequelize) => {
    const Class = sequelize.define("classes", {
        id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            primaryKey: true
        },
        name: {
            type: Sequelize.STRING
        },
        subject: {
            type: Sequelize.STRING
        },
        section: {
            type: Sequelize.STRING
        },
        description: {
            type: Sequelize.STRING
        }
    });

    return Class;
};
