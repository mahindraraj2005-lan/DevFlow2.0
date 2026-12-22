const express = require("express");
const router = express.Router();
const Service = require("../models/service");
const userScope = require("../middleware/userScope");

router.use(userScope);

function normalizeEndpointUrl(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("Endpoint URL must be a valid http:// or https:// URL");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Endpoint URL must start with http:// or https://");
  }
  return parsed.toString();
}

router.get("/", async (req, res) => {
  try {
    const services = await Service.find({ userEmail: req.userEmail }).sort({ createdAt: -1 });
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  if (!name) {
    return res.status(400).json({ message: "Service name is required" });
  }

  let endpointUrl = "";
  try {
    endpointUrl = normalizeEndpointUrl(req.body.endpointUrl);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }

  const service = new Service({
    userEmail: req.userEmail,
    name,
    endpointUrl,
    status: req.body.status || "Healthy",
    lastChecked: req.body.lastChecked || new Date(),
  });

  try {
    const newService = await service.save();
    res.status(201).json(newService);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { userEmail: _ignored, ...updates } = req.body || {};
    if (typeof updates.name === "string") {
      updates.name = updates.name.trim();
      if (!updates.name) return res.status(400).json({ message: "Service name cannot be empty" });
    }
    if ("endpointUrl" in updates) {
      updates.endpointUrl = normalizeEndpointUrl(updates.endpointUrl);
      if (!updates.endpointUrl) {
        updates.latencyMs = null;
        updates.statusCode = null;
      }
    }
    updates.lastChecked = new Date();

    const service = await Service.findOneAndUpdate(
      { _id: req.params.id, userEmail: req.userEmail },
      updates,
      { new: true, runValidators: true }
    );
    if (!service) return res.status(404).json({ message: "Service not found" });
    res.json(service);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.post("/:id/check", async (req, res) => {
  try {
    const service = await Service.findOne({ _id: req.params.id, userEmail: req.userEmail });
    if (!service) return res.status(404).json({ message: "Service not found" });

    if (!service.endpointUrl) {
      service.lastChecked = new Date();
      service.latencyMs = null;
      service.statusCode = null;
      const saved = await service.save();
      return res.json({ ...saved.toObject(), checkedLive: false });
    }

    let targetUrl;
    try {
      targetUrl = normalizeEndpointUrl(service.endpointUrl);
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }

    const start = performance.now();
    try {
      const response = await fetch(targetUrl, {
        method: "GET",
        signal: AbortSignal.timeout(6000),
      });
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      service.latencyMs = latencyMs;
      service.statusCode = response.status;

      if (response.ok) {
        service.status = latencyMs > 2000 ? "Warning" : "Healthy";
      } else if (response.status >= 500) {
        service.status = "Down";
      } else {
        service.status = "Warning";
      }
    } catch {
      service.latencyMs = Math.max(1, Math.round(performance.now() - start));
      service.statusCode = null;
      service.status = "Down";
    }

    service.lastChecked = new Date();
    const saved = await service.save();
    res.json({ ...saved.toObject(), checkedLive: true });
  } catch (e) {
    res.status(400).json({ message: e.message });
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
