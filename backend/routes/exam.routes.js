const { verifyToken } = require("../middleware/authJwt");
const controller = require("../controllers/exam.controller");

module.exports = function (app) {
    app.use(function (req, res, next) {
        res.header("Access-Control-Allow-Headers", "x-access-token, Origin, Content-Type, Accept");
        next();
    });

    app.post("/api/exams", [verifyToken], controller.create);
    app.get("/api/exams", [verifyToken], controller.findAll);
    app.put("/api/exams/:id", [verifyToken], controller.update);
    app.delete("/api/exams/:id", [verifyToken], controller.delete);
};
