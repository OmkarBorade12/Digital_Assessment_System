const jwt = require("jsonwebtoken");
const config = process.env;
const db = require("../models");
const User = db.user;

verifyToken = (req, res, next) => {
    let token = req.headers["x-access-token"];

    if (!token) {
        return res.status(403).send({
            message: "No token provided!"
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).send({
                message: "Unauthorized!"
            });
        }
        req.userId = decoded.id;
        next();
    });
};

isAdmin = (req, res, next) => {
    User.findByPk(req.userId).then(user => {
        if (user.role === "admin") {
            next();
            return;
        }

        res.status(403).send({
            message: "Require Admin Role!"
        });
        return;
    });
};

isTeacher = (req, res, next) => {
    User.findByPk(req.userId).then(user => {
        if (user.role === "teacher") {
            next();
            return;
        }

        res.status(403).send({
            message: "Require Teacher Role!"
        });
        return;
    });
};

const authJwt = {
    verifyToken: verifyToken,
    isAdmin: isAdmin,
    isTeacher: isTeacher
};
module.exports = authJwt;
