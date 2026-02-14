export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  
  // 1. Process the input (e.g., save to DB or run a function)
  const processedData = {
    text: body.message,
    timestamp: new Date().toISOString(),
  };

  console.log('body message: ' + body);
  console.log('body message JSON: ' + JSON.stringify(body));
  console.log('Pushing message: ' + JSON.stringify(body));

  // 2. "Shout" the data to the hub so the stream catches it
  hub.emit('update', body);

  return { status: 'Broadcasted' };
});
