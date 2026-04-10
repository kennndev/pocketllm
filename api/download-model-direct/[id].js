const { getModelConfig } = require("../../lib/models");
const { buildSignedDownload } = require("../../lib/r2");

module.exports = async function handler(req, res) {
  try {
    const model = getModelConfig(req.query.id);

    if (!model) {
      return res.status(404).json({
        ok: false,
        error: "Unknown model id",
        requestedId: req.query.id,
      });
    }

    const signed = await buildSignedDownload(model);
    return res.redirect(302, signed.url);
  } catch (error) {
    console.error("Direct signed URL redirect error:", error);
    return res.status(500).json({
      ok: false,
      error: error.message || "Internal server error",
    });
  }
};
