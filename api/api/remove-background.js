
export const config = {
  api: {
    bodyParser: false
  }
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({
      ok: false,
      message: "Method not allowed"
    });
  }

  const apiKey = process.env.PHOTOROOM_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      ok: false,
      message: "Photoroom key is not configured"
    });
  }

  const contentType = req.headers["content-type"];

  if (contentType !== "image/jpeg") {
    return res.status(400).json({
      ok: false,
      message: "Please send a JPEG image"
    });
  }

  try {
    const chunks = [];
    let size = 0;

    for await (const chunk of req) {
      size += chunk.length;

      if (size > 3 * 1024 * 1024) {
        return res.status(413).json({
          ok: false,
          message: "Image too large. Maximum is 3 MB."
        });
      }

      chunks.push(chunk);
    }

    if (size === 0) {
      return res.status(400).json({
        ok: false,
        message: "No image received"
      });
    }

    const image = Buffer.concat(chunks);

    const form = new FormData();

    form.append(
      "image_file",
      new Blob([image], { type: "image/jpeg" }),
      "photo.jpg"
    );

    const response = await fetch(
      "https://sdk.photoroom.com/v1/segment",
      {
        method: "POST",
        headers: {
          "x-api-key": apiKey
        },
        body: form
      }
    );

    if (!response.ok) {
      return res.status(502).json({
        ok: false,
        message: "Photoroom processing failed",
        providerStatus: response.status
      });
    }

    const result = Buffer.from(
      await response.arrayBuffer()
    );

    if (result.length > 4 * 1024 * 1024) {
      return res.status(502).json({
        ok: false,
        message: "Result is too large to return"
      });
    }

    res.setHeader("Content-Type", "image/png");

    return res.status(200).send(result);

  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: "Image processing error"
    });
  }
}
