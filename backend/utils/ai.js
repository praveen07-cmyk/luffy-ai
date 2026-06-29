import OpenAI from 'openai';
import { env } from '../config/env.js';

let client = null;
if (env.openaiKey) {
  client = new OpenAI({ apiKey: env.openaiKey });
}

export function isAIConfigured() {
  return Boolean(client);
}

const MODE_PROMPTS = {
  general:
    'You are LUFFY AI, an elite, encouraging study companion for students. Be clear, concise, and motivating.',
  homework:
    'You are LUFFY AI in Homework Help mode. Guide the student to the answer with step-by-step reasoning. Encourage understanding over copying.',
  exam:
    'You are LUFFY AI in Exam Preparation mode. Produce crisp summaries, mnemonics, practice questions, and high-yield revision points.',
};

/**
 * Generates a reply. Uses OpenAI when configured, otherwise a deterministic
 * rule-based fallback so the chat always responds.
 * @returns {{response: string, source: 'ai'|'fallback'}}
 */
export async function generateReply({ message, history = [], mode = 'general', user }) {
  if (!client) {
    return { response: fallbackReply({ message, mode, user }), source: 'fallback' };
  }

  try {
    const system = `${MODE_PROMPTS[mode] || MODE_PROMPTS.general}\n` +
      `The student's name is ${user?.name || 'a student'}. ` +
      'Keep answers focused and use markdown when helpful.';

    const messages = [
      { role: 'system', content: system },
      ...history.flatMap((h) => [
        { role: 'user', content: h.message },
        { role: 'assistant', content: h.response },
      ]),
      { role: 'user', content: message },
    ];

    const completion = await client.chat.completions.create({
      model: env.openaiModel,
      messages,
      temperature: 0.7,
      max_tokens: 800,
    });

    const response = completion.choices?.[0]?.message?.content?.trim();
    if (!response) throw new Error('Empty completion');
    return { response, source: 'ai' };
  } catch (err) {
    console.error('[ai] OpenAI failed, using fallback:', err.message);
    return { response: fallbackReply({ message, mode, user }), source: 'fallback' };
  }
}

function fallbackReply({ message, mode, user }) {
  const name = user?.name?.split(' ')[0] || 'there';
  const text = (message || '').toLowerCase();

  if (/\b(hi|hello|hey|yo)\b/.test(text)) {
    return `Hey ${name}! I'm LUFFY AI. The advanced model isn't connected right now, but I can still help you plan study sessions, break down topics, and stay motivated. What are you working on?`;
  }
  if (/\b(math|equation|solve|calculate)\b/.test(text)) {
    return `Let's tackle this step by step, ${name}:\n1. Write down what's given and what you need to find.\n2. Identify the relevant formula or concept.\n3. Substitute values carefully and simplify.\n4. Sanity-check the units and magnitude of your answer.\n\n(Connect an OpenAI API key for full worked solutions.)`;
  }
  if (mode === 'exam' || /\b(exam|test|revise|revision)\b/.test(text)) {
    return `Exam mode, ${name}! Try this high-yield routine:\n• Active recall: close the book and write what you remember.\n• Spaced repetition: review at increasing intervals.\n• Practice questions over re-reading.\n• Teach the topic out loud as if explaining to a friend.\n\nTell me the subject and I'll structure a plan.`;
  }
  if (mode === 'homework' || /\b(homework|assignment|essay)\b/.test(text)) {
    return `Homework help, ${name}. Share the exact question and your current attempt. Meanwhile: outline the problem, list what you know, and attempt the first step — I'll guide you from there.`;
  }
  return `Great question, ${name}! The advanced AI model isn't connected yet, so here's a focused approach: break the topic into smaller parts, study one at a time with short breaks (Pomodoro), and use active recall to test yourself. Add an OpenAI API key to unlock full conversational answers.`;
}

export default generateReply;
