import env from '#start/env'

export interface VectorConfig {
  dbConnection: string | undefined
  collection: string | undefined
}

const pgVector: VectorConfig = {
  dbConnection: env.get('DB_CONNECTION_URL'),
  collection: env.get('PGVECTOR_COLLECTION'),
}

export default pgVector
