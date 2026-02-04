import OpenAI from "openai";

const getClient = (apiKey) => {
  const isGroq = apiKey?.startsWith('gsk_');
  return new OpenAI({
    apiKey: apiKey,
    baseURL: isGroq ? "https://api.groq.com/openai/v1" : "https://api.x.ai/v1",
    dangerouslyAllowBrowser: true 
  });
};

export const fetchData = async ({ prompt, jsonMode = false }) => {
  const apiKey = import.meta.env.VITE_GROK_API_KEY;
  if (!apiKey) {
    throw new Error("Configuration missing. Please check your environment variables.");
  }

  const isGroq = apiKey.startsWith('gsk_');
  const client = getClient(apiKey);

  try {
    const params = {
      model: isGroq ? "llama-3.3-70b-versatile" : "grok-2-latest",
      messages: [
        { role: "system", content: "You are a technical documentation assistant." + (jsonMode ? " Response must be in valid JSON." : "") },
        { role: "user", content: prompt }
      ],
    };

    if (jsonMode) {
      params.response_format = { type: "json_object" };
    }

    const completion = await client.chat.completions.create(params);
    const content = completion.choices[0].message.content;

    if (jsonMode) {
        try {
            return JSON.parse(content);
        } catch (e) {
            console.error("Parse error:", content);
            throw new Error("Invalid response format");
        }
    }

    return content;
  } catch (error) {
    console.error("API Error:", error);
    const errorMessage = error.response?.data?.error?.message || error.message;
    const status = error.status || error.response?.status;
    
    const detailedError = new Error(`Service Error (${status || 'Unknown'}): ${errorMessage}`);
    detailedError.status = status;
    throw detailedError;
  }
};


