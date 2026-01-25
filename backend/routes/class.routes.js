const { verifyToken } = require("../middleware/authJwt");
const controller = require("../controllers/class.controller");

module.exports = function (app) {
    app.use(function (req, res, next) {
        res.header(
            "Access-Control-Allow-Headers",
            "x-access-token, Origin, Content-Type, Accept"
        );
        next();
    });

    app.post("/api/classes", [verifyToken], controller.create);
    app.get("/api/classes", [verifyToken], controller.findAll);
    app.post("/api/classes/enroll", [verifyToken], controller.enroll);
    app.put("/api/classes/:id", [verifyToken], controller.update);
    app.delete("/api/classes/:id", [verifyToken], controller.delete);
    app.put("/api/classes/enroll/status", [verifyToken], controller.updateEnrollmentStatus);
    app.post("/api/classes/join", [verifyToken], controller.joinAsTeacher);
    app.put("/api/classes/teacher/status", [verifyToken], controller.updateTeacherStatus);
    app.post("/api/classes/leave", [verifyToken], controller.leave);
};
