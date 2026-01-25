const { verifyToken } = require("../middleware/authJwt");
const controller = require("../controllers/result.controller");

module.exports = function (app) {
    app.use(function (req, res, next) {
        res.header("Access-Control-Allow-Headers", "x-access-token, Origin, Content-Type, Accept");
        next();
    });

    app.post("/api/results", [verifyToken], controller.create);
    app.get("/api/results", [verifyToken], controller.findAll);
    app.put("/api/results/:id", [verifyToken], controller.update);
};
