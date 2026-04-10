const MODEL_REGISTRY = {
  "gemma3-1b-it": {
    id: "gemma3-1b-it",
    name: "Gemma 3 1B IT",
    provider: "Google",
    runtime: "mediapipe_task",
    format: "task",
    key: "models/gemma/gemma3-1b-it/v1/Gemma3-1B-IT_multi-prefill-seq_q4_ekv2048.task",
    fileName: "Gemma3-1B-IT_multi-prefill-seq_q4_ekv2048.task",
  },
  "bonsai-1.7b": {
    id: "bonsai-1.7b",
    name: "Bonsai 1.7B",
    provider: "PrismML",
    runtime: "gguf_llama",
    format: "gguf",
    key: "models/bonsai/bonsai-1.7b-q1_0.gguf",
    fileName: "bonsai-1.7b-q1_0.gguf",
  },
  "bonsai-4b": {
    id: "bonsai-4b",
    name: "Bonsai 4B",
    provider: "PrismML",
    runtime: "gguf_llama",
    format: "gguf",
    key: "models/bonsai/bonsai-4b-q1_0.gguf",
    fileName: "bonsai-4b-q1_0.gguf",
  },
};

const MODEL_ALIASES = {
  "prismml-1.7b": "bonsai-1.7b",
  "prismml-4b": "bonsai-4b",
  "bonsai1.7b": "bonsai-1.7b",
  "bonsai4b": "bonsai-4b",
};

function resolveModelId(rawId) {
  if (!rawId || typeof rawId !== "string") return null;
  const normalized = rawId.trim().toLowerCase();
  return MODEL_ALIASES[normalized] || normalized;
}

function getModelConfig(rawId) {
  const resolvedId = resolveModelId(rawId);
  if (!resolvedId) return null;
  return MODEL_REGISTRY[resolvedId] || null;
}

module.exports = { MODEL_REGISTRY, getModelConfig };
