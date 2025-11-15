async function testConnection() {
  try {
    // Test health endpoint
    const healthResponse = await fetch('http://localhost:3002/api/health');
    const healthData = await healthResponse.json();
    console.log('Health check:', healthData);
    
    // Test chat endpoint with a simple message
    const chatResponse = await fetch('http://localhost:3002/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: 'Hello, this is a test message',
        history: []
      }),
    });
    
    console.log('Chat response status:', chatResponse.status);
    const chatData = await chatResponse.json();
    console.log('Chat response:', chatData);
  } catch (error) {
    console.error('Error testing connection:', error);
  }
}

testConnection();