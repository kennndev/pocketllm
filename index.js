/**
 * Local development server only.
 * Vercel uses the /api directory — this file is not part of the deployment.
 */
const express = require("express");
require("dotenv").config();

const { MODEL_REGISTRY, getModelConfig } = require("./lib/models");
const { buildSignedDownload, SIGNED_URL_EXPIRY_SECONDS } = require("./lib/r2");

const REQUIRED_ENV_VARS = [
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
];

for (const key of REQUIRED_ENV_VARS) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const app = express();
app.disable("x-powered-by");

app.get("/", (_req, res) => {
  res.type("text/plain").send("PocketLLM model download backend is running");
});

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "pocketllm-download-backend", models: Object.keys(MODEL_REGISTRY) });
});

app.get("/models", (_req, res) => {
  const models = Object.values(MODEL_REGISTRY).map((m) => ({
    id: m.id, name: m.name, provider: m.provider, runtime: m.runtime, format: m.format, fileName: m.fileName,
  }));
  res.json({ ok: true, count: models.length, models });
});

app.get("/download-model/:id", async (req, res) => {
  try {
    const model = getModelConfig(req.params.id);
    if (!model) {
      return res.status(404).json({ ok: false, error: "Unknown model id", requestedId: req.params.id, availableModels: Object.keys(MODEL_REGISTRY) });
    }
    const signed = await buildSignedDownload(model);
    return res.json({ ok: true, ...model, expiresIn: SIGNED_URL_EXPIRY_SECONDS, ...signed });
  } catch (error) {
    console.error("Signed URL error:", error);
    return res.status(500).json({ ok: false, error: error.message || "Internal server error" });
  }
});

app.get("/download-model-direct/:id", async (req, res) => {
  try {
    const model = getModelConfig(req.params.id);
    if (!model) {
      return res.status(404).json({ ok: false, error: "Unknown model id", requestedId: req.params.id });
    }
    const signed = await buildSignedDownload(model);
    return res.redirect(302, signed.url);
  } catch (error) {
    console.error("Direct signed URL redirect error:", error);
    return res.status(500).json({ ok: false, error: error.message || "Internal server error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
