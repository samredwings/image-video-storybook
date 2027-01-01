---
id: training/playbook/endpoints-the-colab-notebook-exposes
scope: project
created: 2027-01-01T12:42:51.812Z
updated: 2027-01-01T15:20:54.690Z
tags: ["training","playbook"]
---

<!-- training
kind: playbook
source: colab/README.md
applied: 5
-->
Context: Google Colab — Free GPU Backend for Storybook Studio


| Endpoint          | Method | Description                      |
| ----------------- | ------ | -------------------------------- |
| `/generate/text`  | POST   | Text generation (mistral/llama2) |
| `/generate/image` | POST   | Image generation (SDXL)          |
| `/generate/video` | POST   | Video generation (CogVideoX)     |
| `/health`         | GET    | Health check                     |
