const db = require("../models");
const Exam = db.exam;
const Question = db.question;

exports.create = async (req, res) => {
    try {
        const exam = await Exam.create(req.body);
        if (req.body.questions && Array.isArray(req.body.questions)) {
            // Assign questions to this exam
            await Question.update({ examId: exam.id }, { where: { id: req.body.questions } });
        }
        res.send(exam);
    } catch (err) {
        res.status(500).send({
            message: err.message || "Some error occurred while creating the Exam."
        });
    }
};

exports.findAll = async (req, res) => {
    try {
        let exams = await Exam.findAll({
            include: ["questions", {
                model: db.class,
                as: "class",
                include: ["students"]
            }]
        });

        const now = new Date();
        const expiredIds = [];

        // Check for expiration
        exams.forEach(exam => {
            if (exam.status === 'Active' && exam.date && exam.endTime) {
                try {
                    const dateParts = exam.date.split('-');
                    const timeParts = exam.endTime.split(':');

                    if (dateParts.length === 3 && timeParts.length >= 2) {
                        const examEnd = new Date(
                            parseInt(dateParts[0]),
                            parseInt(dateParts[1]) - 1, // Month is 0-indexed
                            parseInt(dateParts[2]),
                            parseInt(timeParts[0]),
                            parseInt(timeParts[1])
                        );

                        if (examEnd < now) {
                            expiredIds.push(exam.id);
                            // Update the local instance to reflect the new status in the response immediately
                            exam.status = 'Completed';
                        }
                    }
                } catch (e) {
                    console.error("Error parsing exam date/time", e);
                }
            }
        });

        // Bulk update in DB if any expired
        if (expiredIds.length > 0) {
            await Exam.update({ status: 'Completed' }, { where: { id: expiredIds } });
            console.log(`Auto-completed ${expiredIds.length} exams.`);
        }

        res.send(exams);
    } catch (err) {
        res.status(500).send({
            message: err.message || "Some error occurred while retrieving exams."
        });
    }
};

exports.update = async (req, res) => {
    const id = req.params.id;
    try {
        const [num] = await Exam.update(req.body, { where: { id: id } });
        if (num == 1) {
            if (req.body.questions && Array.isArray(req.body.questions)) {
                // Determine assumption: Questions belong to one exam. 
                // We clear previous associations and set new ones.
                // 1. Unlink all questions currently linked to this exam
                await Question.update({ examId: null }, { where: { examId: id } });
                // 2. Link new questions
                await Question.update({ examId: id }, { where: { id: req.body.questions } });
            }
            res.send({ message: "Exam updated successfully." });
        } else {
            res.send({ message: `Cannot update Exam with id=${id}.` });
        }
    } catch (err) {
        res.status(500).send({ message: "Error updating Exam with id=" + id });
    }
};

exports.delete = (req, res) => {
    const id = req.params.id;
    Exam.destroy({ where: { id: id } })
        .then(num => {
            if (num == 1) {
                res.send({ message: "Exam deleted successfully!" });
            } else {
                res.send({ message: `Cannot delete Exam with id=${id}.` });
            }
        })
        .catch(err => {
            res.status(500).send({ message: "Could not delete Exam with id=" + id });
        });
};
