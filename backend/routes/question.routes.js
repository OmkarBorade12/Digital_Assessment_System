const { verifyToken } = require("../middleware/authJwt");
const controller = require("../controllers/question.controller");

module.exports = function (app) {
    app.use(function (req, res, next) {
        res.header("Access-Control-Allow-Headers", "x-access-token, Origin, Content-Type, Accept");
        next();
    });

    app.post("/api/questions", [verifyToken], controller.create);
    app.get("/api/questions", [verifyToken], controller.findAll);
    app.put("/api/questions/:id", [verifyToken], controller.update);
    app.delete("/api/questions/:id", [verifyToken], controller.delete);
};
