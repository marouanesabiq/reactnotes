import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

const STYLE_LABELS: Record<string, string> = {
  formal: "Formel",
  concise: "Concis",
  professional: "Professionnel",
};

const STYLE_PROMPTS: Record<string, string> = {
  formal: `Réécrivez le texte fourni dans un style formel et soutenu en français.
Évitez le langage familier. Utilisez des tournures élégantes et précises.
Retournez UNIQUEMENT le texte réécrit, sans explications ni commentaires.`,
  concise: `Réécrivez le texte fourni de manière très concise en français.
Supprimez les répétitions et les informations secondaires. Conservez l'essentiel.
Retournez UNIQUEMENT le texte réécrit, sans explications ni commentaires.`,
  professional: `Réécrivez le texte fourni dans un style professionnel et adapté au milieu de travail en français.
Utilisez un ton neutre, structuré et confidentiel.
Retournez UNIQUEMENT le texte réécrit, sans explications ni commentaires.`,
};

function localRewrite(text: string, style: string): string {
  const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter((s) => s.length > 10);
  if (sentences.length === 0) return "Aucun contenu à reformuler.";

  if (style === "formal") {
    const formalMap: Record<string, string> = {
      "je vais": "je vais procéder à",
      "on peut": "il est possible de",
      "c'est": "il s'agit de",
      "ça": "cela",
      "très": "particulièrement",
      "mais": "cependant",
      "donc": "par conséquent",
      "aussi": "également",
      "en plus": "de surcroît",
      "par contre": "en revanche",
    };
    let result = text;
    for (const [informal, formal] of Object.entries(formalMap)) {
      result = result.replace(new RegExp(`\\b${informal}\\b`, "gi"), formal);
    }
    return result;
  }

  if (style === "concise") {
    const keep = Math.max(1, Math.ceil(sentences.length * 0.6));
    return sentences.slice(0, keep).join(". ") + ".";
  }

  if (style === "professional") {
    const intro = "Dans le cadre de cette démarche, ";
    const firstSentence = sentences[0].charAt(0).toLowerCase() + sentences[0].slice(1);
    const rest = sentences.slice(1).join(". ");
    return intro + firstSentence + (rest ? ". " + rest + "." : ".");
  }

  return text;
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { content, style = "formal" } = await request.json();
  if (!content) return NextResponse.json({ error: "No content provided" }, { status: 400 });

  const plainText = stripHtml(content);
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;

  if (wordCount < 5) {
    return NextResponse.json({
      rewritten: "✍️ Le texte est trop court pour être reformulé.",
      style: STYLE_LABELS[style] || style,
      originalLength: wordCount,
      newLength: 0,
    });
  }

  const deepseekApiKey = process.env.DEEPSEEK_API_KEY;
  const deepseekApiUrl = process.env.DEEPSEEK_API_URL || "https://api.deepseek.com";

  if (!deepseekApiKey) {
    const rewritten = localRewrite(plainText, style);
    return NextResponse.json({
      rewritten,
      style: STYLE_LABELS[style] || style,
      originalLength: wordCount,
      newLength: rewritten.split(/\s+/).filter(Boolean).length,
    });
  }

  try {
    const systemPrompt = STYLE_PROMPTS[style] || STYLE_PROMPTS.formal;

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
        temperature: 0.5,
        max_tokens: 1500,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("DeepSeek Rewrite error:", res.status, errText);
      throw new Error(`DeepSeek API error ${res.status}`);
    }

    const data = await res.json();
    const rewritten = data.choices?.[0]?.message?.content?.trim() || localRewrite(plainText, style);

    return NextResponse.json({
      rewritten,
      style: STYLE_LABELS[style] || style,
      originalLength: wordCount,
      newLength: rewritten.split(/\s+/).filter(Boolean).length,
    });
  } catch (error) {
    console.error("Rewrite error:", error);
    const rewritten = localRewrite(plainText, style);
    return NextResponse.json({
      rewritten,
      style: STYLE_LABELS[style] || style,
      originalLength: wordCount,
      newLength: rewritten.split(/\s+/).filter(Boolean).length,
      warning: "Analyse IA indisponible — utilisation de l'analyse locale.",
    });
  }
}
