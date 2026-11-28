// Called from the Home page to wake the Python function before anyone submits.
export async function GET() {
  const url = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}/api/py/predict` : null;
  if (url) await fetch(url, { method: "GET", signal: AbortSignal.timeout(8000) }).catch(() => null);
  return Response.json({ ok: true });
}
