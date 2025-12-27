// src/lambdas/index.handler.js
import { Readable } from 'node:stream';

export const handler = awslambda.streamifyResponse(async (event, responseStream, _context) => {
  try {
    console.log('Received event:', JSON.stringify(event, null, 2));
    
    // Convert the event to a readable stream
    const requestStream = Readable.from(JSON.stringify({
      message: 'Hello from Live Agent Chat!',
      input: event
    }));

    // Pipe the data to the response stream
    await new Promise((resolve, reject) => {
      requestStream.pipe(responseStream)
        .on('error', reject)
        .on('finish', resolve);
    });

  } catch (error) {
    console.error('Error:', error);
    responseStream.write(JSON.stringify({ 
      error: 'Internal Server Error',
      message: error.message 
    }));
  } finally {
    responseStream.end();
  }
});