const express = require("express");
const router = express.Router();
const Project = require("../models/project");
const userScope = require("../middleware/userScope");

router.use(userScope);

router.get("/", async (req, res) => {
  try {
    const projects = await Project.find({ userEmail: req.userEmail }).sort({ createdAt: -1 });
    res.json(
      projects.map((p) => {
        const obj = p.toObject();
        return {
          ...obj,
          name: (obj.name || "").toUpperCase(),
          priority: obj.priority || "Medium",
        };
      })
    );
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
      if (req.body.progress !== undefined) exactMatch.progress = req.body.progress;
      if (typeof req.body.description === "string" && req.body.description.trim()) {
        exactMatch.description = req.body.description.trim();
      }
      const updated = await exactMatch.save();
      return res.status(200).json({ ...updated.toObject(), _updated: true });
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
      description: req.body.description || "",
      priority: req.body.priority || "Medium",
      status: req.body.status || "Active",
      progress: req.body.progress ?? 0,
    });
    res.status(201).json(await project.save());
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const doc = await Project.findOneAndDelete({ _id: req.params.id, userEmail: req.userEmail });
    if (!doc) return res.status(404).json({ message: "Project not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
