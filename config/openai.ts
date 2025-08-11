import env from '#start/env'

export interface OpenAIConfig {
  apiKey: string
  embedModel: string
  chatModel: string
  temperature: number
}

const openai: OpenAIConfig = {
  apiKey: env.get('OPENAI_API_KEY') as string,
  embedModel: env.get('OPENAI_EMBEDDING_MODEL', 'text-embedding-3-small'),
  chatModel: env.get('OPENAI_CHAT_MODEL', 'gpt-3.5-turbo-0125'),
  temperature: Number(env.get('OPENAI_TEMPERATURE', '0.2')),
}

export default openai
