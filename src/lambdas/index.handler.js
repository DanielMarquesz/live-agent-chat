import { Readable } from 'node:stream';

// Simula uma função que processa dados em chunks
async function* generateChunks(data) {
  const chunks = [
    `Starting processing for: ${data.message || 'No message'}\n\n`,
    "Processing chunk 1...\n",
    "Processing chunk 2...\n",
    "Processing chunk 3...\n",
    "Finalizing...\n\n",
    `Processing complete at: ${new Date().toISOString()}`
  ];

  for (const chunk of chunks) {
    await new Promise(resolve => setTimeout(resolve, 500));
    yield chunk;
  }
}

export const handler = awslambda.streamifyResponse(async (event, responseStream, _context) => {
  try {
    console.log('Received event:', JSON.stringify(event, null, 2));
    const body = event.body ? JSON.parse(event.body) : {};
    
    // Configura os cabeçalhos da resposta
    responseStream = awslambda.HttpResponseStream.from(responseStream, {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Credentials': true,
        'Transfer-Encoding': 'chunked'
      }
    });

    const readable = Readable.from(generateChunks(body));

    for await (const chunk of readable) {
      console.log('Sending chunk:', chunk);
      responseStream.write(chunk);
      // Força o envio do chunk
      await new Promise(resolve => setTimeout(resolve, 10));
    }

  } catch (error) {
    console.error('Error in handler:', error);
    responseStream.write(JSON.stringify({ 
      error: 'Internal Server Error',
      message: error.message 
    }));
  } finally {
    responseStream.end();
  }
});