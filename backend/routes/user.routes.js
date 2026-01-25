const { verifyToken } = require("../middleware/authJwt");
const controller = require("../controllers/user.controller");

module.exports = function (app) {
    app.use(function (req, res, next) {
        res.header(
            "Access-Control-Allow-Headers",
            "x-access-token, Origin, Content-Type, Accept"
        );
        next();
    });

    app.get("/api/users", [verifyToken], controller.findAll);
    app.get("/api/users/:id", [verifyToken], controller.findOne);
    app.put("/api/users/:id", [verifyToken], controller.update);
    app.delete("/api/users/:id", [verifyToken], controller.delete);
};
