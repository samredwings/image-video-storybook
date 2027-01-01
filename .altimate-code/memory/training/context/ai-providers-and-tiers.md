---
id: training/context/ai-providers-and-tiers
scope: project
created: 2027-01-01T12:42:56.348Z
updated: 2027-01-01T15:20:54.690Z
tags: ["training","context"]
citations: [{"file":"FEATURES.md","line":7,"note":"Pricing tiers and AI providers"}]
---

<!-- training
kind: context
source: FEATURES.md
applied: 5
-->
# AI Providers & Pricing Tiers (from FEATURES.md)

- **Free Tier ($0 default)** — requires `HUGGINGFACE_API_KEY`:
  - Text: Mistral 7B, Llama 2, Zephyr (HuggingFace)
  - Image: Stable Diffusion XL (HuggingFace)
  - Video: CogVideoX (HuggingFace)
  - Optional free GPU backend: Google Colab (`COLAB_ENDPOINT`)
- **BYOK (optional paid keys)**:
  - OpenAI GPT-4 (text/roleplay)
  - Runway ML (video)
  - Pika Labs (video)
  - ElevenLabs (voice narration / TTS)
  - Replicate (mentioned in .env.example for style transfer/image processing)
