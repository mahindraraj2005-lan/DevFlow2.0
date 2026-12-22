const express = require("express");
const router = express.Router();
const Deployment = require("../models/deploy");
const Project = require("../models/project");
const userScope = require("../middleware/userScope");

router.use(userScope);

router.get("/", async (req, res) => {
  try {
    const deployments = await Deployment.find({ userEmail: req.userEmail })
      .populate("project")
      .sort({ deployedAt: -1 });
    res.json(deployments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const ownProject = await Project.findOne({ _id: req.body.project, userEmail: req.userEmail });
    if (!ownProject) return res.status(404).json({ message: "Project not found" });

    const deployment = new Deployment({
      userEmail: req.userEmail,
      project: req.body.project,
      version: typeof req.body.version === "string" ? req.body.version.trim() : "",
      stage: req.body.stage,
      status: req.body.status,
    });
    const newDeployment = await deployment.save();
    await newDeployment.populate("project");
    res.status(201).json(newDeployment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { userEmail: _ignored, ...updates } = req.body || {};
    if (updates.project) {
      const ownProject = await Project.findOne({ _id: updates.project, userEmail: req.userEmail });
      if (!ownProject) return res.status(404).json({ message: "Project not found" });
    }
    if (typeof updates.version === "string") {
      updates.version = updates.version.trim();
      if (!updates.version) return res.status(400).json({ message: "Version cannot be empty" });
    }
    if (updates.stage || updates.status) {
      updates.deployedAt = new Date();
    }

    const updated = await Deployment.findOneAndUpdate(
      { _id: req.params.id, userEmail: req.userEmail },
      updates,
      { new: true, runValidators: true }
    ).populate("project");
    if (!updated) return res.status(404).json({ message: "Deployment not found" });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const doc = await Deployment.findOneAndDelete({ _id: req.params.id, userEmail: req.userEmail });
    if (!doc) return res.status(404).json({ message: "Deployment not found" });
    res.json({ message: "Deleted" });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;
