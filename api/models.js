const { MODEL_REGISTRY } = require("../lib/models");

module.exports = function handler(_req, res) {
  const models = Object.values(MODEL_REGISTRY).map((model) => ({
    id: model.id,
    name: model.name,
    provider: model.provider,
    runtime: model.runtime,
    format: model.format,
    fileName: model.fileName,
  }));

  res.status(200).json({
    ok: true,
    count: models.length,
    models,
  });
};
