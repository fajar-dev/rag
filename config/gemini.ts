import env from '#start/env'

export interface GeminiConfig {
  apiKey: string
  embedModel: string
  chatModel: string
  temperature: number
}

const gemini: GeminiConfig = {
  apiKey: env.get('GOOGLE_API_KEY') as string,
  embedModel: env.get('GEMINI_EMBEDDING_MODEL', 'gemini-embedding-001'),
  chatModel: env.get('GEMINI_CHAT_MODEL', 'gemini-2.0-flash'),
  temperature: Number(env.get('OPENAI_TEMPERATURE', '0')),
}

export default gemini
