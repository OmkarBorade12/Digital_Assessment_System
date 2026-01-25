const db = require("../models");
const Result = db.result;

exports.create = (req, res) => {
    Result.create(req.body)
        .then(data => {
            res.send(data);
        })
        .catch(err => {
            res.status(500).send({
                message: err.message || "Some error occurred while saving the Result."
            });
        });
};

exports.findAll = (req, res) => {
    const studentId = req.query.studentId;
    var condition = studentId ? { studentId: studentId } : null;

    Result.findAll({
        where: condition,
        include: ["exam", "user"]
    })
        .then(data => {
            res.send(data);
        })
        .catch(err => {
            res.status(500).send({
                message: err.message || "Some error occurred while retrieving results."
            });
        });
};

exports.update = (req, res) => {
    const id = req.params.id;
    Result.update(req.body, {
        where: { id: id }
    })
        .then(num => {
            if (num == 1) {
                res.send({ message: "Result updated successfully." });
            } else {
                res.send({ message: `Cannot update Result with id=${id}.` });
            }
        })
        .catch(err => {
            res.status(500).send({ message: "Error updating Result with id=" + id });
        });
};
