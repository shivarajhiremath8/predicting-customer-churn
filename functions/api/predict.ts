import { calculatePrediction } from '../../src/utils/predictLogic';

export async function onRequestPost(context: any) {
  try {
    const data = await context.request.json();
    const result = calculatePrediction(data);

    return new Response(JSON.stringify(result), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { 
      status: 400,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }
}
