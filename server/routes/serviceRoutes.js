const express = require("express");
const router = express.Router();
const Service = require("../models/service");
const userScope = require("../middleware/userScope");

router.use(userScope);

router.get("/", async (req, res) => {
  try {
    const services = await Service.find({ userEmail: req.userEmail });
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", async (req, res) => {
  const service = new Service({
    userEmail: req.userEmail,
    name: req.body.name,
    status: req.body.status,
    lastChecked: req.body.lastChecked,
  });

  try {
    const newService = await service.save();
    res.status(201).json(newService);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const doc = await Service.findOneAndDelete({ _id: req.params.id, userEmail: req.userEmail });
    if (!doc) return res.status(404).json({ message: "Service not found" });
    res.json({ message: "Deleted" });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;
