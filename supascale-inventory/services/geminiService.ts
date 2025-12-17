import { GoogleGenAI, Type } from "@google/genai";
import { Product } from '../types';

const getClient = () => {
  // Use process.env.API_KEY directly as per guidelines.
  // Assumes API_KEY is available in the environment.
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const analyzeProductPrice = async (product: Product): Promise<string> => {
  try {
    const ai = getClient();
    const prompt = `
      Analyze the following product:
      Name: ${product.name}
      Category: ${product.category}
      Price: $${product.price}

      Provide a 1-sentence assessment of whether this price seems competitive for a generic market, 
      and a 1-sentence marketing tagline.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No analysis available.";
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return "AI analysis unavailable.";
  }
};

export const predictCategory = async (name: string, price: number, existingCategories: string[]): Promise<string> => {
  try {
    const ai = getClient();
    // Filter unique categories and limit to avoid huge prompts
    const uniqueCats = Array.from(new Set(existingCategories)).slice(0, 20);
    
    const categoriesStr = uniqueCats.length > 0 
      ? `Choose from these existing categories if applicable: ${uniqueCats.join(', ')}.`
      : 'Suggest a standard e-commerce category.';
      
    const prompt = `
      Classify this product into a single concise category.
      Product Name: "${name}"
      Price: $${price}
      ${categoriesStr}
      
      Return ONLY the category name as a plain string. Do not include punctuation or "Category:".
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text?.trim() || "Uncategorized";
  } catch (error) {
    console.error("Gemini classification failed:", error);
    return "Classification Error";
  }
};

export const generateMockProductData = async (count: number = 5): Promise<Omit<Product, 'id' | 'created_at'>[]> => {
  try {
    const ai = getClient();
    const prompt = `Generate ${count} realistic product items for an e-commerce inventory. 
    They should be in categories: Electronics, Clothing, Home, or Sports.
    Return JSON only.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              category: { type: Type.STRING },
              price: { type: Type.NUMBER },
            },
            required: ['name', 'category', 'price']
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Failed to generate mock data", error);
    return [];
  }
};
