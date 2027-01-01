---
id: training/playbook/quick-start
scope: project
created: 2027-01-01T12:42:51.809Z
updated: 2027-01-01T15:28:45.523Z
tags: ["training","playbook"]
---

<!-- training
kind: playbook
source: colab/README.md
applied: 6
-->
Context: Google Colab — Free GPU Backend for Storybook Studio


1. Open the notebook in Colab:
   [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/YOUR_USERNAME/image-video-storybook/blob/main/colab/storybook_colab.ipynb)

2. Run all cells — the notebook will:
   - Install dependencies (PyTorch, transformers, diffusers, etc.)
   - Load models for text, image, and video generation
   - Start a Gradio/FastAPI server
   - Expose a public URL via ngrok or Gradio share link

3. Copy the generated URL (looks like `https://xxxx.gradio.live` or `https://xxxx.ngrok.io`)

4. Set it in your `.env`:

   ```
   COLAB_ENDPOINT=https://your-colab-url.gradio.live
   ```

5. Restart Storybook Studio — it will now route AI requests to Colab's free GPU!
