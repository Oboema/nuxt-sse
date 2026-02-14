// server/api/messages.get.ts
export default defineEventHandler(async (event) => {
  const { res } = event.node;

  // 1. Set headers to tell the browser this is a continuous stream
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  // 2. Helper function to format and send the message
  const sendMessage = (data: any) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  // 3. Simulate an update (e.g., someone adds a new shape to the Malieveld)
  // const interval = setInterval(() => {
  //   const mockMessage = {
  //     id: Date.now(),
  //     user: 'System',
  //     text: `New update received at ${new Date().toLocaleTimeString()}`
  //   };
  //   sendMessage(mockMessage);
  // }, 5000); // Sends a message every 5 seconds

  // 4. Clean up the interval when the user closes the connection
  res.on('close', () => {
    // clearInterval(interval);
    res.end();
    hub.off('update', onMessage);
  });

  // Subscribe to the hub
  hub.on('update', (data: any) => {
    console.log('Hub received update: ' + JSON.stringify(data));
    sendMessage(data);
  });

  // 5. Return a promise that never resolves to keep the connection open
  return new Promise(() => {});
});

