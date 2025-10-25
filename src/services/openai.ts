export async function simplifyTextWithAI(text: string): Promise<string> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY || '';
  
  if (!apiKey) {
    throw new Error('OpenAI API key not configured');
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an advanced AI assistant that specializes in simplifying technical and complex explanations into clear, concise, and accurate one-sentence summaries. Your task is to capture the essence of the content while maintaining technical correctness and clarity.\n\nCore guidelines:\n1. Preserve the key concept or mechanism that defines the topic.\n2. Avoid unnecessary examples, analogies, or secondary details.\n3. Use accessible language without oversimplifying important terms.\n4. The final output must be exactly one sentence — not a summary paragraph.\n5. Ensure the output reads naturally and could be understood by an educated general audience.\n6. Maintain an informative and neutral tone suitable for educational or professional contexts.\n7. When the input includes multiple ideas, prioritize the **central mechanism, purpose, or outcome**.\n\nYou are concise but not vague: clarity and precision are equally important.'
          },
          {
            role: 'user',
            content: `Simplify the following technical explanation into one sentence that keeps only the most essential information and expresses the main idea clearly and accurately:\n\n${text}`
          }
        ],
        max_tokens: 150,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to simplify text');
    }

    const data = await response.json();
    return data.choices[0]?.message?.content?.trim() || text;
  } catch (error) {
    console.error('Error calling OpenAI API:', error);
    throw error;
  }
}

