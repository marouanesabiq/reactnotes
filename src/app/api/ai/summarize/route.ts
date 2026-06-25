import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function localSummarize(text: string): string {
  const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter((s) => s.length > 20);
  if (sentences.length === 0) return "Aucun contenu à résumer.";

  const wordCount = text.split(/\s+/).filter(Boolean).length;

  if (sentences.length <= 2) return sentences.join(". ") + ".";

  const selected: string[] = [];
  selected.push(sentences[0]);
  if (sentences.length > 4) selected.push(sentences[Math.floor(sentences.length / 2)]);
  selected.push(sentences[sentences.length - 1]);

  return `📋 **Résumé** (${wordCount} mots → ${selected.length} points clés)\n\n${selected.join(". ")}.`;
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { content, title } = await request.json();
  if (!content) return NextResponse.json({ error: "No content provided" }, { status: 400 });

  const plainText = stripHtml(content);
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;

  if (wordCount < 10) {
    return NextResponse.json({
      summary: "✍️ Le texte est trop court pour être résumé. Ajoutez plus de contenu.",
      wordCount,
      title: title || "Note",
    });
  }

  const deepseekApiKey = process.env.DEEPSEEK_API_KEY;
  const deepseekApiUrl = process.env.DEEPSEEK_API_URL || "https://api.deepseek.com";

  if (!deepseekApiKey) {
    const summary = localSummarize(plainText);
    return NextResponse.json({ summary, wordCount, title: title || "Note" });
  }

  try {
    const systemPrompt = `Vous êtes un assistant expert en synthèse de documents.
Résumez le texte fourni de manière concise, claire et structurée en français.
Utilisez des puces (•) pour les points clés si le texte le justifie.
Limitez le résumé à 3-5 phrases ou points clés maximum.
Commencez par "📋 **Résumé :**" suivi du contenu.`;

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
          { role: "user", content: `Résumez ce texte (${wordCount} mots) :\n\n${plainText}` },
        ],
        temperature: 0.4,
        max_tokens: 500,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("DeepSeek Summarize error:", res.status, errText);
      throw new Error(`DeepSeek API error ${res.status}`);
    }

    const data = await res.json();
    const summary = data.choices?.[0]?.message?.content?.trim() || localSummarize(plainText);

    return NextResponse.json({ summary, wordCount, title: title || "Note" });
  } catch (error) {
    console.error("Summarize error:", error);
    const summary = localSummarize(plainText);
    return NextResponse.json({
      summary,
      wordCount,
      title: title || "Note",
      warning: "Analyse IA indisponible — utilisation de l'analyse locale.",
    });
  }
}
