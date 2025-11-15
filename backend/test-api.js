// Simple test using only fetch to check API access
async function testAPI() {
  try {
    console.log("Testing API key with direct fetch calls...");

    // Test with a model that should work
    console.log("\nTesting content generation with gemini-2.0-flash...");
    const generateResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyCIJwVgM9P8JhQKRg2GArsNuMmbzcsd4Z8",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: "Say hello in one word."
            }]
          }]
        })
      }
    );
    
    if (generateResponse.ok) {
      const data = await generateResponse.json();
      console.log("✓ Content generation successful!");
      console.log("Response:", data.candidates[0].content.parts[0].text);
    } else {
      console.log("✗ Content generation failed:", generateResponse.status, generateResponse.statusText);
      const errorText = await generateResponse.text();
      console.log("Error details:", errorText);
    }
  } catch (error) {
    console.error("Error:", error.message);
  }
}

testAPI();