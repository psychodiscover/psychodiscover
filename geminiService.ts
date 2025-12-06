
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Question, TestConfig, LanguageCode } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing!");
    // In a real app, handle this gracefully.
  }
  return new GoogleGenAI({ apiKey: apiKey || 'dummy-key-for-types' });
};

const getLanguageName = (code: LanguageCode): string => {
  switch (code) {
    case 'ar': return 'Arabic';
    case 'zh': return 'Chinese (Simplified)';
    case 'fr': return 'French';
    case 'es': return 'Spanish';
    case 'de': return 'German';
    case 'ru': return 'Russian';
    default: return 'English';
  }
};

export const generateTestAnalysis = async (
  test: TestConfig,
  answers: Record<number, string>,
  language: LanguageCode
): Promise<{ text: string; scores: { name: string; value: number }[] }> => {
  const ai = getClient();
  const langName = getLanguageName(language);
  
  // Format answers for the prompt
  const answerSummary = test.questions.map(q => {
    const answerLabel = q.options.find(o => o.value === answers[q.id])?.label || answers[q.id];
    return `- Question: ${q.text}\n  Answer: ${answerLabel}`;
  }).join('\n');

  const prompt = `
    Act as a world-class psychologist. Analyze the following personality test results.
    
    Test Title: ${test.title}
    Test Description: ${test.description}
    
    User Answers:
    ${answerSummary}
    
    Task:
    1. Provide a detailed, empathetic, and insightful personality analysis based on these answers (approx 300 words). Use Markdown formatting (bolding key terms).
    2. Provide 3-5 numerical scores (0-100) representing key traits relevant to this test (e.g., Logic, Empathy, Risk-Taking).
    
    Output Format:
    Return a JSON object strictly with this schema:
    {
      "analysis": "markdown string...",
      "scores": [
        { "name": "Trait Name", "value": 75 },
        ...
      ]
    }
    
    Language Requirement:
    The content of the "analysis" and score "names" MUST be in ${langName}.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      text: result.analysis || "Analysis failed to generate.",
      scores: result.scores || []
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      text: "We could not generate a personalized analysis at this time due to a connection error. However, based on your answers, you show strong engagement with the assessment!",
      scores: [{ name: "Completion", value: 100 }]
    };
  }
};

export const chatWithPersona = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[],
  language: LanguageCode
) => {
  const ai = getClient();
  const langName = getLanguageName(language);
  
  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    history: history,
    config: {
      systemInstruction: `You are a fun, witty, and insightful personality guru named "PsychoBot". You help users understand themselves better. Keep answers short, fun, and engaging. Respond in ${langName}.`
    }
  });

  try {
    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Chat Error", error);
    return "I'm having a little trouble thinking right now. Ask me again in a moment!";
  }
};

export const generateStorySegment = async (
  previousContext: string,
  userChoice: string,
  language: LanguageCode
) => {
  const ai = getClient();
  const langName = getLanguageName(language);

  const prompt = `
    We are playing an interactive choose-your-own-adventure story to analyze personality.
    Previous Context: ${previousContext}
    User Choice: ${userChoice}
    
    Task:
    1. Write the next short segment of the story (max 100 words).
    2. Provide 2 distinct choices for what the user does next.
    
    Output JSON:
    {
      "story_segment": "...",
      "choices": ["Option A", "Option B"]
    }
    
    Language: ${langName}
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return { story_segment: "The story ends here mysteriously.", choices: [] };
  }
};
