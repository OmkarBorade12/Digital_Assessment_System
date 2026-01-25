const db = require("../models");
const Class = db.class;
const User = db.user;

exports.create = (req, res) => {
    Class.create({
        name: req.body.name,
        subject: req.body.subject,
        section: req.body.section,
        description: req.body.description
    })
        .then(classData => {
            // If teacher created it, auto-assign them?
            // For now just return
            res.send(classData);
        })
        .catch(err => {
            res.status(500).send({
                message: err.message || "Some error occurred while creating the Class."
            });
        });
};

exports.findAll = (req, res) => {
    Class.findAll({
        include: [
            { model: User, as: "teachers", attributes: ['id', 'name', 'email'] },
            { model: User, as: "students", attributes: ['id', 'name'] }
        ]
    })
        .then(data => {
            res.send(data);
        })
        .catch(err => {
            res.status(500).send({
                message: err.message || "Some error occurred while retrieving classes."
            });
        });
};

exports.enroll = async (req, res) => {
    try {
        const classId = req.body.classId;
        const studentId = req.userId; // From JWT

        const classObj = await Class.findByPk(classId);
        const user = await User.findByPk(studentId);

        if (!classObj || !user) {
            return res.status(404).send({ message: "Class or User not found" });
        }

        // Add to join table
        // We probably want to set a status as 'pending'
        // For simplicity in this demo, let's auto-enroll or use defaults
        // If we defined columns in the 'through' table, we pass them in the second arg
        await classObj.addStudent(user, { through: { status: 'pending' } });

        res.send({ message: "Enrolled successfully (pending approval)!" });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.update = (req, res) => {
    const id = req.params.id;

    Class.update(req.body, {
        where: { id: id }
    })
        .then(num => {
            if (num == 1) {
                res.send({
                    message: "Class was updated successfully."
                });
            } else {
                res.send({
                    message: `Cannot update Class with id=${id}. Maybe Class was not found or req.body is empty!`
                });
            }
        })
        .catch(err => {
            res.status(500).send({
                message: "Error updating Class with id=" + id
            });
        });
};

exports.delete = (req, res) => {
    const id = req.params.id;

    Class.destroy({
        where: { id: id }
    })
        .then(num => {
            if (num == 1) {
                res.send({
                    message: "Class was deleted successfully!"
                });
            } else {
                res.send({
                    message: `Cannot delete Class with id=${id}. Maybe Class was not found!`
                });
            }
        })
        .catch(err => {
            res.status(500).send({
                message: "Could not delete Class with id=" + id
            });
        });
};

exports.updateEnrollmentStatus = async (req, res) => {
    try {
        const { classId, studentId, status } = req.body;

        const classObj = await Class.findByPk(classId);
        const user = await User.findByPk(studentId);

        if (!classObj || !user) {
            return res.status(404).send({ message: "Class or User not found" });
        }

        // Update the join table status
        // Using addStudent with through attributes updates existing association
        await classObj.addStudent(user, { through: { status: status } });

        // If status is 'rejected' or 'deleted', maybe we want to remove them?
        // For now, let's just set status.
        // If status is 'rejected', ClassRequests.jsx usually hides them or shows them as rejected.
        // If we want to remove: await classObj.removeStudent(user);

        res.send({ message: `Enrollment updated to ${status}` });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.joinAsTeacher = async (req, res) => {
    try {
        const classId = req.body.classId;
        const teacherId = req.userId; // From JWT

        const classObj = await Class.findByPk(classId);
        const user = await User.findByPk(teacherId);

        if (!classObj || !user) {
            return res.status(404).send({ message: "Class or User not found" });
        }

        // Add to teacher_classes join table with status 'pending'
        await classObj.addTeacher(user, { through: { status: 'pending' } });

        res.send({ message: "Join request sent successfully (pending approval)!" });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.updateTeacherStatus = async (req, res) => {
    try {
        const { classId, teacherId, status } = req.body;
        const classObj = await Class.findByPk(classId);
        const user = await User.findByPk(teacherId);

        if (!classObj || !user) return res.status(404).send({ message: "Not found" });

        await classObj.addTeacher(user, { through: { status: status } });
        res.send({ message: `Teacher status updated to ${status}` });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.leave = async (req, res) => {
    try {
        const classId = req.body.classId;
        const studentId = req.userId; // From JWT

        const classObj = await Class.findByPk(classId);
        const user = await User.findByPk(studentId);

        if (!classObj || !user) {
            return res.status(404).send({ message: "Class or User not found" });
        }

        await classObj.removeStudent(user);
        res.send({ message: "Left class successfully!" });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};
