import { PGVectorStore } from '@langchain/community/vectorstores/pgvector'
import { OpenAIEmbeddings } from '@langchain/openai'
import pgVectorConfig from '#config/pgvector'
import openaiConfig from '#config/openai'

/**
 * Singleton Embeddings (dibuat sekali saja)
 */
export const embeddings = new OpenAIEmbeddings({
  apiKey: openaiConfig.apiKey,
  modelName: openaiConfig.embedModel,
})

/**
 * Dapatkan / buat tabel pgvector sesuai config
 */
export async function dbVector() {
  return PGVectorStore.initialize(embeddings, {
    postgresConnectionOptions: {
      connectionString: pgVectorConfig.dbConnection,
    },
    tableName: pgVectorConfig.collection ?? 'default_collection',
  })
}
