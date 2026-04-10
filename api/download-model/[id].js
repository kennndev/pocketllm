const { getModelConfig, MODEL_REGISTRY } = require("../../lib/models");
const { buildSignedDownload, SIGNED_URL_EXPIRY_SECONDS } = require("../../lib/r2");

module.exports = async function handler(req, res) {
  try {
    const model = getModelConfig(req.query.id);

    if (!model) {
      return res.status(404).json({
        ok: false,
        error: "Unknown model id",
        requestedId: req.query.id,
        availableModels: Object.keys(MODEL_REGISTRY),
      });
    }

    const signed = await buildSignedDownload(model);

    return res.status(200).json({
      ok: true,
      id: model.id,
      name: model.name,
      provider: model.provider,
      runtime: model.runtime,
      format: model.format,
      key: model.key,
      fileName: model.fileName,
      expiresIn: SIGNED_URL_EXPIRY_SECONDS,
      url: signed.url,
      contentLength: signed.contentLength,
      contentType: signed.contentType,
      eTag: signed.eTag,
      lastModified: signed.lastModified,
    });
  } catch (error) {
    console.error("Signed URL error:", error);
    return res.status(500).json({
      ok: false,
      error: error.message || "Internal server error",
    });
  }
};
