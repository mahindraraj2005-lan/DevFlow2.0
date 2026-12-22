const express = require("express");
const router = express.Router();
const Project = require("../models/project");
const Issue = require("../models/issue");
const Deployment = require("../models/deploy");
const userScope = require("../middleware/userScope");

router.use(userScope);

const clampProgress = (val) => Math.min(100, Math.max(0, Number(val) || 0));

const serializeProject = (doc) => {
  const obj = doc.toObject();
  return {
    ...obj,
    name: (obj.name || "").toUpperCase(),
    priority: obj.priority || "Medium",
  };
};

router.get("/", async (req, res) => {
  try {
    const projects = await Project.find({ userEmail: req.userEmail }).sort({ createdAt: -1 });
    res.json(projects.map(serializeProject));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const rawName = typeof req.body.name === "string" ? req.body.name : "";
    const baseName = rawName.trim().replace(/\s+/g, " ").toUpperCase();
    if (!baseName) {
      return res.status(400).json({ message: "Project name is required" });
    }

    const hasTrailingSpace = rawName.length > rawName.trimEnd().length;
    const forceSeparate = Boolean(req.body.createSeparate) || hasTrailingSpace;

    const userProjects = await Project.find({ userEmail: req.userEmail });
    const exactMatch = userProjects.find((p) => (p.name || "").trim().toUpperCase() === baseName);

    if (exactMatch && !forceSeparate) {
      exactMatch.name = baseName;
      if (req.body.priority) exactMatch.priority = req.body.priority;
      if (req.body.status) exactMatch.status = req.body.status;
      if (req.body.progress !== undefined) exactMatch.progress = clampProgress(req.body.progress);
      if (typeof req.body.repositoryUrl === "string") {
        exactMatch.repositoryUrl = req.body.repositoryUrl.trim();
      }
      if (typeof req.body.description === "string" && req.body.description.trim()) {
        exactMatch.description = req.body.description.trim();
      }
      const updated = await exactMatch.save();
      return res.status(200).json({ ...serializeProject(updated), _updated: true });
    }

    let finalName = baseName;
    if (exactMatch && forceSeparate) {
      const existingNames = new Set(userProjects.map((p) => (p.name || "").trim().toUpperCase()));
      let counter = 2;
      while (existingNames.has(`${baseName} ${counter}`)) {
        counter += 1;
      }
      finalName = `${baseName} ${counter}`;
    }

    const project = new Project({
      userEmail: req.userEmail,
      name: finalName,
      description: typeof req.body.description === "string" ? req.body.description.trim() : "",
      repositoryUrl: typeof req.body.repositoryUrl === "string" ? req.body.repositoryUrl.trim() : "",
      priority: req.body.priority || "Medium",
      status: req.body.status || "Active",
      progress: clampProgress(req.body.progress),
    });
    const saved = await project.save();
    res.status(201).json(serializeProject(saved));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userEmail: req.userEmail });
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (typeof req.body.name === "string") {
      const nextName = req.body.name.trim().replace(/\s+/g, " ").toUpperCase();
      if (!nextName) {
        return res.status(400).json({ message: "Project name cannot be empty" });
      }
      const conflict = await Project.findOne({
        userEmail: req.userEmail,
        _id: { $ne: project._id },
        name: nextName,
      });
      if (conflict) {
        return res.status(409).json({ message: `Project "${nextName}" already exists` });
      }
      project.name = nextName;
    }

    if (typeof req.body.description === "string") project.description = req.body.description.trim();
    if (typeof req.body.repositoryUrl === "string") project.repositoryUrl = req.body.repositoryUrl.trim();
    if (req.body.priority) project.priority = req.body.priority;
    if (req.body.status) project.status = req.body.status;
    if (req.body.progress !== undefined) project.progress = clampProgress(req.body.progress);

    const updated = await project.save();
    res.json(serializeProject(updated));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const doc = await Project.findOneAndDelete({ _id: req.params.id, userEmail: req.userEmail });
    if (!doc) return res.status(404).json({ message: "Project not found" });

    const [issuesResult, deploysResult] = await Promise.all([
      Issue.deleteMany({ project: doc._id, userEmail: req.userEmail }),
      Deployment.deleteMany({ project: doc._id, userEmail: req.userEmail }),
    ]);

    res.json({
      message: "Deleted",
      deletedIssues: issuesResult.deletedCount || 0,
      deletedDeployments: deploysResult.deletedCount || 0,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
