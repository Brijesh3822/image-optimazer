# Shopify Image Optimizer

A complete Shopify image optimization and SEO management application.

## Features
- **Shopify Files Integration**: Real-time synchronization of media files from Shopify Admin.
- **Image Optimization**: High-performance image compression and format conversion (WebP, AVIF, Original).
- **Optimization History**: Complete audit trail of compressed images, space saved, and format changes.
- **Store Settings**: Configurable output formats, compression quality presets, and dimension preservation.
- **SEO & Alt Text Analysis**: Dynamic SEO health score calculation and missing alt text tracking.
- **AI Alt Text Generation**: Vision-powered automatic ecommerce alt text generation using OpenAI multimodal models.

---

## AI Alt Text Configuration

To enable automatic vision-based AI alt text generation, configure your OpenAI API key in your server environment file.

### Environment Setup

Add the following variables to your `.env` file in the project root:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=your_real_key_here
OPENAI_MODEL=gpt-4o-mini
```

> **Note**: `OPENAI_API_KEY` is loaded exclusively by the Node.js server and is never exposed to the client or browser.

### Setup Instructions

1. Create an OpenAI API key from the [OpenAI Platform Dashboard](https://platform.openai.com/api-keys).
2. Put it in the server `.env` file (`OPENAI_API_KEY=sk-proj-...`).
3. Restart the Shopify development server:
   ```bash
   shopify app dev
   ```
4. Open the **Image Optimizer** app in your Shopify store.
5. In **Shopify Files**, select any image and click **AI Generate** to generate descriptive, SEO-optimized alt text.