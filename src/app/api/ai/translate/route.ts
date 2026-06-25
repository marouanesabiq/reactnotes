import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

const LANG_NAMES: Record<string, string> = {
  en: "Anglais",
  es: "Espagnol",
  de: "Allemand",
  ar: "Arabe",
  it: "Italien",
  pt: "Portugais",
};

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { content, lang = "en" } = await request.json();
  if (!content) return NextResponse.json({ error: "No content provided" }, { status: 400 });

  const plainText = stripHtml(content);
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;

  if (wordCount < 3) {
    return NextResponse.json({
      translated: "✍️ Le texte est trop court pour être traduit.",
      lang,
      originalLength: wordCount,
    });
  }

  const deepseekApiKey = process.env.DEEPSEEK_API_KEY;
  const deepseekApiUrl = process.env.DEEPSEEK_API_URL || "https://api.deepseek.com";

  // If no API key, return a clear notice instead of a fake translation
  if (!deepseekApiKey) {
    return NextResponse.json({
      translated: `⚠️ Traduction non disponible : clé API DeepSeek manquante.\n\nConfigurez DEEPSEEK_API_KEY dans votre fichier .env pour activer la traduction vers **${LANG_NAMES[lang] || lang}**.`,
      lang,
      originalLength: wordCount,
    });
  }

  try {
    const langName = LANG_NAMES[lang] || lang;
    const systemPrompt = `Vous êtes un traducteur professionnel expert.
Traduisez le texte fourni par l'utilisateur en ${langName}.
Retournez UNIQUEMENT la traduction, sans commentaires, sans explications, sans balises.
Conservez la mise en forme (sauts de ligne, listes, etc.) autant que possible.`;

    const res = await fetch(`${deepseekApiUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${deepseekApiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: plainText },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("DeepSeek Translate API error:", res.status, errText);
      throw new Error(`DeepSeek API error ${res.status}`);
    }

    const data = await res.json();
    const translated = data.choices?.[0]?.message?.content?.trim() || "Traduction indisponible.";

    return NextResponse.json({
      translated,
      lang,
      originalLength: wordCount,
    });
  } catch (error) {
    console.error("Translation error:", error);
    return NextResponse.json({
      translated: `❌ Erreur lors de la traduction en ${LANG_NAMES[lang] || lang}. Vérifiez votre clé API DeepSeek et réessayez.`,
      lang,
      originalLength: wordCount,
      error: "Translation failed",
    });
  }
}
