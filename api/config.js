
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    return res.status(405).json({
      ok: false,
      message: "Method not allowed"
    });
  }

  const keyConfigured = Boolean(
    process.env.PHOTOROOM_API_KEY
  );

  return res.status(200).json({
    ok: true,
    service: "AI Photo Studio",
    configuration: {
      apiReady: true,
      provider: "Photoroom",
      keyConfigured,
      providerConnected: keyConfigured
    }
  });
}
