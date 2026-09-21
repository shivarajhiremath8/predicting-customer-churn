export async function onRequestGet() {
  return new Response(JSON.stringify({ status: 'ok', service: 'RetainAI API' }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
