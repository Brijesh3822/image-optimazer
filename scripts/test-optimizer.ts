process.env.ALLOW_TEST_LOOPBACK = "true";
import sharp from "sharp";
import {
  optimizeBuffer,
  optimizeImage,
  getOptimizedFileName,
  getImageMimeType,
  isSupportedImageFormat,
} from "../app/services/imageOptimizer.server";
import http from "node:http";

async function runTests() {
  console.log("==================================================");
  console.log("STARTING IMAGE OPTIMIZER VERIFICATION SUITE");
  console.log("==================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName} ${detail ? `(${detail})` : ""}`);
      failed++;
    }
  }

  // 1. Test filename conversion
  console.log("--- 1. Filename Extension Transformations ---");
  assert(
    getOptimizedFileName("product-image.png", "webp") === "product-image.webp",
    "PNG -> WEBP filename",
    getOptimizedFileName("product-image.png", "webp")
  );
  assert(
    getOptimizedFileName("product-image.jpeg", "webp") === "product-image.webp",
    "JPEG -> WEBP filename"
  );
  assert(
    getOptimizedFileName("product.name.with.dots.jpg", "webp") === "product.name.with.dots.webp",
    "Filename with multiple dots -> WEBP"
  );
  assert(
    getOptimizedFileName("photo.png", "jpeg") === "photo.jpg",
    "PNG -> JPEG filename uses .jpg"
  );
  assert(
    getOptimizedFileName("banner.webp", "png") === "banner.png",
    "WEBP -> PNG filename"
  );

  // 2. Test format support check
  console.log("\n--- 2. Supported Format Detection ---");
  assert(isSupportedImageFormat("png"), "PNG is supported");
  assert(isSupportedImageFormat("jpeg"), "JPEG is supported");
  assert(isSupportedImageFormat("jpg"), "JPG is supported");
  assert(isSupportedImageFormat("webp"), "WEBP is supported");
  assert(!isSupportedImageFormat("gif"), "GIF is unsupported");
  assert(!isSupportedImageFormat("pdf"), "PDF is unsupported");
  assert(!isSupportedImageFormat("mp4"), "MP4 is unsupported");
  assert(getImageMimeType("webp") === "image/webp", "MIME type for webp");
  assert(getImageMimeType("png") === "image/png", "MIME type for png");
  assert(getImageMimeType("avif") === "image/avif", "MIME type for avif");
  assert(getImageMimeType("jpeg") === "image/jpeg", "MIME type for jpeg");
  assert(getImageMimeType("jpg") === "image/jpeg", "MIME type for jpg");

  // 3. Test PNG -> WEBP Optimization
  console.log("\n--- 3. PNG -> WEBP Compression ---");
  // Generate a realistic high-color PNG image
  const rawPng = await sharp({
    create: {
      width: 600,
      height: 400,
      channels: 4,
      background: { r: 230, g: 100, b: 60, alpha: 1 },
    },
  })
    .composite([
      {
        input: await sharp({
          create: {
            width: 300,
            height: 200,
            channels: 4,
            background: { r: 50, g: 150, b: 240, alpha: 0.8 },
          },
        }).png().toBuffer(),
        top: 50,
        left: 50,
      },
    ])
    .png()
    .toBuffer();

  const pngResult = await optimizeBuffer(rawPng, "test-product.png", {
    format: "webp",
    quality: 80,
  });

  assert(pngResult.success === true, "PNG -> WEBP optimization succeeded");
  if (pngResult.success) {
    assert(
      pngResult.optimizedFormat === "webp",
      `Target format is webp (got ${pngResult.optimizedFormat})`
    );
    assert(
      pngResult.optimizedFileName === "test-product.webp",
      `Optimized filename is test-product.webp (got ${pngResult.optimizedFileName})`
    );
    assert(
      pngResult.originalWidth === 600 && pngResult.originalHeight === 400,
      `Dimensions preserved: ${pngResult.originalWidth}x${pngResult.originalHeight}`
    );
    assert(
      pngResult.savedBytes > 0,
      `Saved bytes > 0 (${pngResult.savedBytes} bytes saved, ${pngResult.savedPercentage}%)`
    );
    assert(
      pngResult.savedPercentage > 0,
      `Saved percentage calculated correctly: ${pngResult.savedPercentage}%`
    );
  }

  // 4. Test JPEG -> WEBP Optimization
  console.log("\n--- 4. JPEG -> WEBP Compression ---");
  const rawJpeg = await sharp({
    create: {
      width: 800,
      height: 600,
      channels: 3,
      background: { r: 120, g: 180, b: 220 },
    },
  })
    .jpeg({ quality: 100 })
    .toBuffer();

  const jpegResult = await optimizeBuffer(rawJpeg, "sample.jpg", {
    format: "webp",
    quality: 80,
  });

  assert(jpegResult.success === true, "JPEG -> WEBP optimization succeeded");
  if (jpegResult.success) {
    assert(
      jpegResult.optimizedFormat === "webp",
      `Target format is webp (got ${jpegResult.optimizedFormat})`
    );
    assert(
      jpegResult.optimizedFileName === "sample.webp",
      `Optimized filename is sample.webp`
    );
    assert(
      jpegResult.savedBytes > 0,
      `Saved bytes: ${jpegResult.savedBytes} (${jpegResult.savedPercentage}%)`
    );
  }

  // 5. Test WEBP -> WEBP Re-compression
  console.log("\n--- 5. WEBP -> WEBP Optimization ---");
  // Generate random pixel noise buffer to simulate real photograph high-entropy content
  const width = 200;
  const height = 200;
  const pixelBuffer = Buffer.alloc(width * height * 3);
  for (let i = 0; i < pixelBuffer.length; i++) {
    pixelBuffer[i] = (i * 37 + (i % 256) * 17) % 256;
  }
  const rawWebp = await sharp(pixelBuffer, {
    raw: { width, height, channels: 3 },
  })
    .webp({ quality: 100 })
    .toBuffer();

  const webpResult = await optimizeBuffer(rawWebp, "photo.webp", {
    format: "webp",
    quality: 60,
  });

  if (!webpResult.success) {
    console.log("WebP test failed with:", webpResult);
  } else {
    console.log(`WebP original: ${webpResult.originalSize} bytes -> optimized: ${webpResult.optimizedSize} bytes`);
  }

  assert(webpResult.success === true, "WEBP -> WEBP optimization succeeded");
  if (webpResult.success) {
    assert(
      webpResult.savedBytes > 0,
      `WEBP savings: ${webpResult.savedBytes} bytes (${webpResult.savedPercentage}%)`
    );
  }

  // 6. Test Width Resize (without enlargement)
  console.log("\n--- 6. Width Resizing (without enlargement) ---");
  const resizeResult = await optimizeBuffer(rawPng, "resize-test.png", {
    format: "webp",
    width: 300,
  });

  assert(resizeResult.success === true, "Resize optimization succeeded");
  if (resizeResult.success) {
    assert(
      resizeResult.optimizedWidth === 300,
      `Width resized to 300 (got ${resizeResult.optimizedWidth})`
    );
    assert(
      resizeResult.optimizedHeight === 200,
      `Height scaled proportionally to 200 (got ${resizeResult.optimizedHeight})`
    );
  }

  // Try resizing with larger width than original (should not upscale)
  const noUpscaleResult = await optimizeBuffer(rawPng, "no-upscale.png", {
    format: "webp",
    width: 1200, // original is 600
  });

  if (noUpscaleResult.success) {
    assert(
      noUpscaleResult.optimizedWidth === 600,
      `Did not upscale when width > originalWidth (width: ${noUpscaleResult.optimizedWidth})`
    );
  }

  // 7. Test Corrupted / Invalid Image Data
  console.log("\n--- 7. Corrupted Image Error Handling ---");
  const corruptedBuffer = Buffer.from("THIS IS NOT A VALID IMAGE STREAM DATA 1234567890");
  const corruptResult = await optimizeBuffer(corruptedBuffer, "corrupted.jpg");
  assert(
    corruptResult.success === false,
    "Corrupted image correctly returns success: false"
  );
  if (!corruptResult.success) {
    assert(
      corruptResult.error.length > 0,
      `Descriptive error returned: "${corruptResult.error}"`
    );
  }

  // 8. Test Empty Image Buffer
  console.log("\n--- 8. Empty Image Buffer Handling ---");
  const emptyBuffer = Buffer.alloc(0);
  const emptyResult = await optimizeBuffer(emptyBuffer, "empty.png");
  assert(
    emptyResult.success === false,
    "Empty buffer correctly returns success: false"
  );

  // 9. Test Case where Optimized File is Larger
  console.log("\n--- 9. Optimized Image Larger Than Original Guard ---");
  // A tiny 1x1 transparent WebP with minimal bytes
  const tinyWebp = await sharp({
    create: {
      width: 1,
      height: 1,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .webp({ quality: 10 })
    .toBuffer();

  // Try converting tiny WebP to heavy uncompressed PNG
  const largerResult = await optimizeBuffer(tinyWebp, "tiny.webp", {
    format: "png",
    quality: 100,
  });

  assert(
    largerResult.success === false,
    "Rejected when optimized image is larger than original"
  );
  if (!largerResult.success) {
    assert(
      largerResult.error === "Optimized image is larger than the original image.",
      `Correct reason given: "${largerResult.error}"`
    );
  }

  // 10. Test Invalid URL Handling
  console.log("\n--- 10. Invalid URL Error Handling ---");
  const invalidUrlResult = await optimizeImage({
    imageUrl: "not-a-valid-url",
    fileName: "bad.png",
  });
  assert(
    invalidUrlResult.success === false,
    "Invalid URL rejected with success: false"
  );
  if (!invalidUrlResult.success) {
    assert(
      invalidUrlResult.error.includes("Malformed URL") || invalidUrlResult.error.includes("Invalid image URL") || invalidUrlResult.error.includes("Invalid"),
      `Clear error returned: "${invalidUrlResult.error}"`
    );
  }

  // 11. Test Live HTTP Mock Server Download & Optimization
  console.log("\n--- 11. Full HTTP Download & Optimization Pipeline ---");
  const mockServer = http.createServer((req, res) => {
    if (req.url === "/sample.png") {
      res.writeHead(200, { "Content-Type": "image/png" });
      res.end(rawPng);
    } else if (req.url === "/not-found.png") {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not Found");
    } else if (req.url === "/doc.pdf") {
      res.writeHead(200, { "Content-Type": "application/pdf" });
      res.end("%PDF-1.4 test file");
    } else {
      res.writeHead(500);
      res.end("Server Error");
    }
  });

  await new Promise<void>((resolve) => {
    mockServer.listen(8999, "127.0.0.1", () => resolve());
  });

  try {
    // 11a. Test successful download and optimization over HTTP
    const httpSuccess = await optimizeImage({
      imageUrl: "http://127.0.0.1:8999/sample.png",
      fileName: "sample.png",
      options: { format: "webp", quality: 80 },
    });
    assert(
      httpSuccess.success === true,
      "HTTP download and optimize completed successfully"
    );

    // 11b. Test HTTP 404
    const http404 = await optimizeImage({
      imageUrl: "http://127.0.0.1:8999/not-found.png",
      fileName: "missing.png",
    });
    assert(
      http404.success === false && http404.error.includes("404"),
      `HTTP 404 handled gracefully: "${!http404.success ? http404.error : ""}"`
    );

    // 11c. Test Unsupported Content Type (PDF)
    const httpPdf = await optimizeImage({
      imageUrl: "http://127.0.0.1:8999/doc.pdf",
      fileName: "doc.pdf",
    });
    assert(
      httpPdf.success === false && httpPdf.error.includes("Unsupported content-type"),
      `Unsupported MIME type (PDF) rejected: "${!httpPdf.success ? httpPdf.error : ""}"`
    );
  } finally {
    mockServer.close();
  }

  console.log("\n==================================================");
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test execution fatal error:", err);
  process.exit(1);
});
