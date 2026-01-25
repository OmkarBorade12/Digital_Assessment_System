const db = require("../models");
const Question = db.question;

exports.create = (req, res) => {
    Question.create(req.body)
        .then(data => {
            res.send(data);
        })
        .catch(err => {
            res.status(500).send({
                message: err.message || "Some error occurred while creating the Question."
            });
        });
};

exports.findAll = (req, res) => {
    Question.findAll()
        .then(data => {
            res.send(data);
        })
        .catch(err => {
            res.status(500).send({
                message: err.message || "Some error occurred while retrieving questions."
            });
        });
};

exports.delete = (req, res) => {
    const id = req.params.id;
    Question.destroy({ where: { id: id } })
        .then(num => {
            if (num == 1) {
                res.send({ message: "Question deleted successfully!" });
            } else {
                res.send({ message: `Cannot delete Question with id=${id}.` });
            }
        })
        .catch(err => {
            res.status(500).send({ message: "Could not delete Question with id=" + id });
        });
};

exports.update = (req, res) => {
    const id = req.params.id;
    Question.update(req.body, {
        where: { id: id }
    })
        .then(num => {
            if (num == 1) {
                res.send({ message: "Question updated successfully." });
            } else {
                res.send({ message: `Cannot update Question with id=${id}.` });
            }
        })
        .catch(err => {
            res.status(500).send({ message: "Error updating Question with id=" + id });
        });
};
