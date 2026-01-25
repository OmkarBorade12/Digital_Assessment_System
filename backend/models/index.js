const Sequelize = require("sequelize");
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD ? process.env.DB_PASSWORD.trim() : null,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import models
db.user = require("./user.model.js")(sequelize, Sequelize);
db.class = require("./class.model.js")(sequelize, Sequelize);
db.exam = require("./exam.model.js")(sequelize, Sequelize);
db.question = require("./question.model.js")(sequelize, Sequelize);
db.result = require("./result.model.js")(sequelize, Sequelize);
db.studentClass = require("./student_class.model.js")(sequelize, Sequelize);
db.teacherClass = require("./teacher_class.model.js")(sequelize, Sequelize);

// Relationships
// User - Class (Enrollments and Teaching)
db.user.belongsToMany(db.class, { through: db.studentClass, as: "enrolledClasses", foreignKey: "studentId" });
db.class.belongsToMany(db.user, { through: db.studentClass, as: "students", foreignKey: "classId" });

db.user.belongsToMany(db.class, { through: db.teacherClass, as: "teachingClasses", foreignKey: "teacherId" });
db.class.belongsToMany(db.user, { through: db.teacherClass, as: "teachers", foreignKey: "classId" });

// Class Requests (Teachers requesting to join a class)
db.class.hasMany(db.user, { foreignKey: "requestingClassId" }); // Simplified for now, or dedicated table

// Exam relationships
db.class.hasMany(db.exam, { as: "exams" });
db.exam.belongsTo(db.class, { as: "class", foreignKey: "classId" });

// Question relationships
db.exam.hasMany(db.question, { as: "questions", foreignKey: "examId" });
db.question.belongsTo(db.exam, { foreignKey: "examId" });

// Result relationships
db.exam.hasMany(db.result, { as: "results" });
db.result.belongsTo(db.exam, { foreignKey: "examId" });

db.user.hasMany(db.result, { as: "results" });
db.result.belongsTo(db.user, { foreignKey: "studentId" });

module.exports = db;
