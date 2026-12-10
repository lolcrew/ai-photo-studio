
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    return res.status(405).json({
      ok: false,
      message: "Method not allowed"
    });
  }

  return res.status(200).json({
    ok: true,
    service: "AI Photo Studio",
    configuration: {
      apiReady: true,
      providerConnected: false,
      message: "Waiting for AI provider configuration"
    }
  });
}
