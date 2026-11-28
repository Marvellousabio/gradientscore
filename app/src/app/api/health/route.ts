// Called from the Home page to wake the Python function before anyone submits.
export async function GET(req: Request) {
  if (process.env.VERCEL) {
    await fetch(`${new URL(req.url).origin}/api/py/predict`, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  }
  return Response.json({ ok: true });
}
