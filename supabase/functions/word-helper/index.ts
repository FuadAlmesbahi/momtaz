import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { word, userLang = 'ar', targetLang = 'en' } = await req.json();
    
    if (!word || typeof word !== "string") {
      return new Response(
        JSON.stringify({ error: "يجب إدخال كلمة صحيحة" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY not found");
      return new Response(
        JSON.stringify({ error: "خطأ في إعدادات الخادم" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const languageNames: Record<string, string> = {
      ar: 'Arabic',
      en: 'English',
      es: 'Spanish',
      fr: 'French',
      de: 'German',
      it: 'Italian',
      pt: 'Portuguese',
      ru: 'Russian',
      ja: 'Japanese',
      ko: 'Korean',
      zh: 'Chinese',
      hi: 'Hindi',
      tr: 'Turkish',
      nl: 'Dutch',
      pl: 'Polish',
    };

    const userLanguageName = languageNames[userLang] || 'Arabic';
    const targetLanguageName = languageNames[targetLang] || 'English';

    const systemPrompt = `You are a creative educational assistant helping language learners.
Your task:
1. Provide the meaning of the ${targetLanguageName} word "${word}" in ${userLanguageName}
2. Find a word in ${userLanguageName} that sounds similar to the pronunciation of "${word}"
3. Write a funny and memorable sentence in ${userLanguageName} that uses the similar-sounding word

Important rules:
- The similar word must be phonetically close to "${word}"
- The sentence must be funny or strange to be memorable
- The sentence should creatively link the meaning
- Use colloquial language if it makes it funnier

Respond ONLY in valid JSON format (no markdown, no code blocks):
{
  "meaning": "meaning in ${userLanguageName}",
  "similarWord": "similar sounding word in ${userLanguageName}",
  "sentence": "funny sentence in ${userLanguageName}"
}

Remember: ALL text fields must be in ${userLanguageName}, not English.`;

    console.log(`Processing word: ${word}`);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `الكلمة: ${word}` }
        ],
        temperature: 0.9,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI API error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "تم تجاوز حد الاستخدام، يرجى المحاولة لاحقاً" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "يجب إضافة رصيد للمتابعة" }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: "حدث خطأ في معالجة الطلب" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    console.log("AI response received");
    
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("No content in AI response");
    }

    // Try to parse JSON from the response
    let result;
    try {
      // Remove markdown code blocks if present
      const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) || content.match(/```\s*([\s\S]*?)\s*```/);
      const jsonStr = jsonMatch ? jsonMatch[1] : content;
      result = JSON.parse(jsonStr.trim());
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      // Fallback: try to extract information manually
      result = {
        meaning: "المعنى غير متوفر",
        similarWord: word,
        sentence: content
      };
    }

    console.log("Successfully processed word:", word);

    return new Response(
      JSON.stringify({
        word: word,
        meaning: result.meaning || "المعنى غير متوفر",
        similarWord: result.similarWord || word,
        sentence: result.sentence || "لم نتمكن من إنشاء جملة"
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );

  } catch (error) {
    console.error("Error in word-helper function:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "حدث خطأ غير متوقع" 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
