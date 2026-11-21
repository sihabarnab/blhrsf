/**
 * Next.js App Router API Route Handler
 * Endpoint: /api/hello
 */

export async function GET() {
  return new Response(
    JSON.stringify({
      status: 'ok',
      service: 'Bangladesh Legal Aid & Human Rights Support Foundation API',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    }
  );
}
