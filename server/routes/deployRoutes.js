const express = require("express");
const router = express.Router();
const Deployment = require("../models/deploy");
const Project = require("../models/project");
const userScope = require("../middleware/userScope");

router.use(userScope);

router.get("/", async (req, res) => {
  try {
    const deployments = await Deployment.find({ userEmail: req.userEmail }).populate("project");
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
      version: req.body.version,
      stage: req.body.stage,
      status: req.body.status,
    });
    const newDeployment = await deployment.save();
    res.status(201).json(newDeployment);
  } catch (err) {
    res.status(400).json({ message: err.message });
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
