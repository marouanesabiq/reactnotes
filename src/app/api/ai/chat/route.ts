import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function extractTasks(text: string): string[] {
  const taskKeywords = [
    /(?:il faut|à faire|todo|tâche|action|devoir|réaliser|effectuer|compléter|terminer|vérifier|préparer|envoyer|contacter|créer|mettre en place)\s+([^.!?\n]+)/gi,
  ];

  const tasks: string[] = [];
  for (const pattern of taskKeywords) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      if (tasks.length < 5) {
        tasks.push("• " + match[1].trim());
      }
    }
  }

  // If no explicit tasks found, generate generic ones from sentences
  if (tasks.length === 0) {
    const sentences = text.split(/[.!?]/).filter((s) => s.trim().length > 15).slice(0, 3);
    sentences.forEach((s, i) => {
      tasks.push(`• Action ${i + 1}: ${s.trim().slice(0, 60)}...`);
    });
  }

  return tasks;
}

function generateResponse(message: string, noteContent: string, noteTitle: string): string {
  const lowerMsg = message.toLowerCase();
  const plainContent = stripHtml(noteContent);
  const wordCount = plainContent.split(/\s+/).length;
  const sentences = plainContent.split(/[.!?]+/).filter((s) => s.trim().length > 10);

  // Greeting
  if (/bonjour|salut|hello|hi\b/.test(lowerMsg)) {
    return `Bonjour ! Je suis votre assistant IntelliNotes 🤖. Je suis ici pour vous aider avec la note **"${noteTitle}"**. Que souhaitez-vous faire ?`;
  }

  // Summary request
  if (/résume|résumé|résumer|summarize|synthèse/.test(lowerMsg)) {
    if (sentences.length === 0) return "La note est vide. Ajoutez du contenu pour que je puisse le résumer.";
    const selected = [sentences[0], sentences[Math.floor(sentences.length / 2)], sentences[sentences.length - 1]]
      .filter(Boolean)
      .join(". ");
    return `📋 **Résumé de "${noteTitle}"** :\n\n${selected}.\n\n*${wordCount} mots au total.*`;
  }

  // Task extraction
  if (/tâche|todo|action|à faire|liste/.test(lowerMsg)) {
    const tasks = extractTasks(plainContent);
    if (tasks.length === 0) return "Je n'ai pas trouvé de tâches explicites dans cette note.";
    return `✅ **Tâches identifiées dans "${noteTitle}"** :\n\n${tasks.join("\n")}`;
  }

  // Word count
  if (/combien|mot|word|caractère|longueur/.test(lowerMsg)) {
    return `📊 La note **"${noteTitle}"** contient :\n- **${wordCount}** mots\n- **${plainContent.length}** caractères\n- **${sentences.length}** phrases`;
  }

  // Date/time questions
  if (/date|quand|créé|créée|modif/.test(lowerMsg)) {
    return `📅 Je n'ai pas accès aux métadonnées de date dans ce contexte. Consultez l'en-tête de la note pour les informations de date.`;
  }

  // Questions about content
  if (/que parle|sujet|thème|about|contient/.test(lowerMsg)) {
    const firstSentence = sentences[0] || "Contenu non disponible.";
    return `📝 La note **"${noteTitle}"** traite de : \n\n*${firstSentence}.*\n\nElle contient ${wordCount} mots au total.`;
  }

  // Improvement suggestion
  if (/améliore|améliorer|suggestion|conseil|aide/.test(lowerMsg)) {
    return `💡 **Suggestions pour améliorer "${noteTitle}"** :\n\n1. Ajoutez des titres de sections (H1, H2) pour structurer\n2. Utilisez des listes à puces pour les points clés\n3. Ajoutez une conclusion synthétique\n4. Vérifiez la grammaire avec l'onglet "Correction"\n5. Partagez la note avec vos collaborateurs`;
  }

  // Help
  if (/aide|help|que peux|que faire/.test(lowerMsg)) {
    return `🤖 **Je peux vous aider à** :\n\n- 📋 **Résumer** votre note\n- ✅ **Extraire les tâches** à faire\n- 📊 **Compter** les mots et phrases\n- 💡 **Suggérer des améliorations**\n- ❓ **Répondre aux questions** sur le contenu\n\nQue souhaitez-vous ?`;
  }

  // Default contextual response
  const preview = plainContent.slice(0, 150);
  return `Je comprends votre question sur **"${noteTitle}"**. Votre note commence par : *"${preview}..."*\n\nPuis-je vous aider à la résumer, extraire des tâches, ou autre chose ?`;
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { message, noteContent = "", noteTitle = "Note" } = await request.json();
  if (!message) return NextResponse.json({ error: "No message provided" }, { status: 400 });

  const deepseekApiKey = process.env.DEEPSEEK_API_KEY;
  const deepseekApiUrl = process.env.DEEPSEEK_API_URL || "https://api.deepseek.com";

  if (!deepseekApiKey) {
    const response = generateResponse(message, noteContent, noteTitle);
    return NextResponse.json({
      response,
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const systemPrompt = `Vous êtes IntelliNotes AI, un assistant IA performant intégré à une application de prise de notes.
L'utilisateur travaille actuellement sur la note "${noteTitle}".
Voici le contenu actuel de la note :
"""
${stripHtml(noteContent)}
"""
Répondez aux questions ou consignes de l'utilisateur de manière concise, précise, et au format Markdown.`;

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
          { role: "user", content: message },
        ],
        temperature: 0.7,
        stream: false,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("DeepSeek API error response:", errText);
      throw new Error("DeepSeek API returned an error status.");
    }

    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content || "Désolé, je n'ai pas pu générer de réponse.";

    return NextResponse.json({
      response: reply,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error communicating with DeepSeek:", error);
    // Robust fallback to local mock assistant response on error
    const response = generateResponse(message, noteContent, noteTitle);
    return NextResponse.json({
      response,
      timestamp: new Date().toISOString(),
      warning: "DeepSeek API failed. Fallback to local assistant.",
    });
  }
}

