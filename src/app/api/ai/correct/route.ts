import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

interface Correction {
  original: string;
  suggestion: string;
  type: "grammaire" | "style" | "orthographe";
  explanation: string;
}

function detectCorrections(text: string): Correction[] {
  const corrections: Correction[] = [];
  const seen = new Set<string>();

  const rules: Array<{
    pattern: RegExp;
    type: "grammaire" | "style" | "orthographe";
    getSuggestion: (match: string) => string;
    explanation: string;
  }> = [
    // Orthographe
    {
      pattern: /\ba cause\b/gi,
      type: "orthographe",
      getSuggestion: () => "à cause",
      explanation: "Accent grave manquant sur 'à'",
    },
    {
      pattern: /\bd'abord\b/gi,
      type: "orthographe",
      getSuggestion: () => "d'abord",
      explanation: "Écriture correcte",
    },
    {
      pattern: /\bpar-ce que\b/gi,
      type: "orthographe",
      getSuggestion: () => "parce que",
      explanation: "'Parce que' s'écrit en deux mots sans tiret",
    },
    {
      pattern: /\bsuis entrain\b/gi,
      type: "orthographe",
      getSuggestion: () => "suis en train",
      explanation: "'En train' s'écrit en deux mots",
    },
    {
      pattern: /\.\.(?!\.)/g,
      type: "orthographe",
      getSuggestion: () => "...",
      explanation: "Les points de suspension s'écrivent avec 3 points",
    },
    {
      pattern: /\b(ca|ça)\b/gi,
      type: "style",
      getSuggestion: () => "cela",
      explanation: "Préférer 'cela' en style formel",
    },
    {
      pattern: /\bquelque chose\b/gi,
      type: "orthographe",
      getSuggestion: () => "quelque chose",
      explanation: "'Quelque chose' s'écrit en deux mots",
    },
    {
      pattern: /\bd'accord\b/gi,
      type: "orthographe",
      getSuggestion: () => "d'accord",
      explanation: "Vérifiez l'apostrophe typographique",
    },
    // Grammaire
    {
      pattern: /\bpeux pas\b/gi,
      type: "grammaire",
      getSuggestion: () => "ne peux pas",
      explanation: "Négation incomplète en français formel",
    },
    {
      pattern: /\bsuis pas\b/gi,
      type: "grammaire",
      getSuggestion: () => "ne suis pas",
      explanation: "Négation incomplète : 'ne...pas' requis",
    },
    {
      pattern: /\bveux pas\b/gi,
      type: "grammaire",
      getSuggestion: () => "ne veux pas",
      explanation: "Négation incomplète en français formel",
    },
    {
      pattern: /\bfait pas\b/gi,
      type: "grammaire",
      getSuggestion: () => "ne fait pas",
      explanation: "Négation incomplète : 'ne...pas' requis",
    },
    {
      pattern: /\b(le|la|les) (le|la|les)\b/gi,
      type: "grammaire",
      getSuggestion: (m) => m.split(" ")[0],
      explanation: "Article répété",
    },
    {
      pattern: /([.!?])\s*([a-zàâçéèêëîïôûùüÿœæ])/g,
      type: "grammaire",
      getSuggestion: (m) => m[0] + " " + m[m.length - 1].toUpperCase(),
      explanation: "La phrase doit commencer par une majuscule après la ponctuation",
    },
    {
      pattern: /\s{2,}/g,
      type: "orthographe",
      getSuggestion: () => " ",
      explanation: "Espace double détecté",
    },
    // Style
    {
      pattern: /\bpar contre\b/gi,
      type: "style",
      getSuggestion: () => "cependant",
      explanation: "Préférer 'cependant' ou 'en revanche' en style formel",
    },
    {
      pattern: /\bbeaucoup de gens\b/gi,
      type: "style",
      getSuggestion: () => "de nombreuses personnes",
      explanation: "Expression plus formelle et précise",
    },
    {
      pattern: /\btrès très\b/gi,
      type: "style",
      getSuggestion: (m) => m.split(" ")[0],
      explanation: "Éviter la répétition d'adverbes",
    },
    {
      pattern: /\bet cetera\b/gi,
      type: "style",
      getSuggestion: () => "etc.",
      explanation: "Abréger 'et cetera' en 'etc.'",
    },
    {
      pattern: /\bje pense que je\b/gi,
      type: "style",
      getSuggestion: () => "je",
      explanation: "Reformulation pour éviter la redondance",
    },
    {
      pattern: /\bau niveau de\b/gi,
      type: "style",
      getSuggestion: () => "en matière de",
      explanation: "'Au niveau de' est souvent un pléonasme ou une formulation floue",
    },
    {
      pattern: /\bvu que\b/gi,
      type: "style",
      getSuggestion: () => "étant donné que",
      explanation: "Préférer 'étant donné que' en style soutenu",
    },
    {
      pattern: /\bfaire une réunion\b/gi,
      type: "style",
      getSuggestion: () => "tenir une réunion",
      explanation: "'Tenir une réunion' est plus approprié",
    },
  ];

  for (const rule of rules) {
    const matches = text.matchAll(rule.pattern);
    for (const match of matches) {
      const key = `${rule.type}:${match[0].toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (corrections.length >= 8) break;
      corrections.push({
        original: match[0],
        suggestion: rule.getSuggestion(match[0]),
        type: rule.type,
        explanation: rule.explanation,
      });
    }
    if (corrections.length >= 8) break;
  }

  return corrections;
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { content } = await request.json();
  if (!content) return NextResponse.json({ error: "No content provided" }, { status: 400 });

  const plainText = stripHtml(content);
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;

  if (wordCount < 3) {
    return NextResponse.json({
      corrections: [],
      score: 100,
      message: "✍️ Votre texte est trop court pour être analysé. Écrivez plus de contenu.",
      wordCount,
    });
  }

  const deepseekApiKey = process.env.DEEPSEEK_API_KEY;
  const deepseekApiUrl = process.env.DEEPSEEK_API_URL || "https://api.deepseek.com";

  if (!deepseekApiKey) {
    const corrections = detectCorrections(plainText);
    const score = Math.max(60, 100 - corrections.length * 8);
    return NextResponse.json({
      corrections,
      score,
      message:
        corrections.length === 0
          ? "✅ Aucune erreur détectée. Votre texte est bien rédigé !"
          : `🔍 ${corrections.length} suggestion(s) d'amélioration trouvée(s).`,
      wordCount,
    });
  }

  try {
    const systemPrompt = `Vous êtes un correcteur d'orthographe, de grammaire et de style expert en français.
Analysez le texte fourni et identifiez les fautes ou les améliorations de style possibles.
Retournez UNIQUEMENT un objet JSON valide avec la structure suivante :
{
  "corrections": [
    {
      "original": "portion exacte du texte à corriger",
      "suggestion": "votre suggestion de correction",
      "type": "grammaire" | "style" | "orthographe",
      "explanation": "courte explication en français"
    }
  ]
}
Si le texte est parfait, retournez: {"corrections": []}
Maximum 8 corrections. Soyez précis et pertinent.`;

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
          { role: "user", content: `Analysez ce texte :\n\n${plainText}` },
        ],
        response_format: { type: "json_object" },
        temperature: 0.1,
        max_tokens: 1000,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("DeepSeek Correction API error:", res.status, errText);
      throw new Error(`DeepSeek API error ${res.status}`);
    }

    const data = await res.json();
    const rawContent = data.choices?.[0]?.message?.content || '{"corrections":[]}';
    
    let resultObj: { corrections: Correction[] };
    try {
      resultObj = JSON.parse(rawContent);
    } catch {
      console.error("Failed to parse DeepSeek JSON:", rawContent);
      throw new Error("Invalid JSON from DeepSeek");
    }
    
    const corrections: Correction[] = Array.isArray(resultObj.corrections) ? resultObj.corrections : [];
    const score = Math.max(20, 100 - corrections.length * 10);

    return NextResponse.json({
      corrections,
      score,
      message:
        corrections.length === 0
          ? "✅ Aucune erreur détectée. Votre texte est bien rédigé !"
          : `🔍 ${corrections.length} suggestion(s) d'amélioration trouvée(s).`,
      wordCount,
    });
  } catch (error) {
    console.error("Error in DeepSeek correction:", error);
    // Fallback to local detector
    const corrections = detectCorrections(plainText);
    const score = Math.max(60, 100 - corrections.length * 8);
    return NextResponse.json({
      corrections,
      score,
      message:
        corrections.length === 0
          ? "✅ Aucune erreur détectée (analyse locale). Votre texte semble bien rédigé !"
          : `🔍 ${corrections.length} suggestion(s) d'amélioration trouvée(s) (analyse locale).`,
      wordCount,
      warning: "Analyse IA indisponible — utilisation de l'analyse locale.",
    });
  }
}
