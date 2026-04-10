const { MODEL_REGISTRY } = require("../lib/models");

module.exports = function handler(_req, res) {
  res.status(200).json({
    ok: true,
    service: "pocketllm-download-backend",
    models: Object.keys(MODEL_REGISTRY),
  });
};
