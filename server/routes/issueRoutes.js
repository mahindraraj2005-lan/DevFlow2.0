const express = require("express");
const router = express.Router();
const Issue = require("../models/issue");
const Project = require("../models/project");
const userScope = require("../middleware/userScope");

router.use(userScope);

router.get("/", async (req, res) => {
  try {
    const issues = await Issue.find({ userEmail: req.userEmail }).populate("project");
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const ownProject = await Project.findOne({ _id: req.body.project, userEmail: req.userEmail });
    if (!ownProject) return res.status(404).json({ message: "Project not found" });

    const issue = new Issue({
      userEmail: req.userEmail,
      title: req.body.title,
      description: req.body.description,
      priority: req.body.priority,
      status: req.body.status,
      project: req.body.project,
    });
    const newIssue = await issue.save();
    res.status(201).json(newIssue);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { userEmail: _ignored, ...updates } = req.body || {};
    const issue = await Issue.findOneAndUpdate(
      { _id: req.params.id, userEmail: req.userEmail },
      updates,
      { new: true }
    );
    if (!issue) return res.status(404).json({ message: "Issue not found" });
    res.json(issue);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const doc = await Issue.findOneAndDelete({ _id: req.params.id, userEmail: req.userEmail });
    if (!doc) return res.status(404).json({ message: "Issue not found" });
    res.json({ message: "Deleted" });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;
