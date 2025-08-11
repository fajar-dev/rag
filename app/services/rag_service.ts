import { RunnableSequence, RunnablePassthrough } from '@langchain/core/runnables'
import { ChatPromptTemplate } from '@langchain/core/prompts'
import { ChatOpenAI } from '@langchain/openai'
import openaiConfig from '#config/openai'
import { dbVector } from '#utils/vector_store'

export class RagService {
  // Simpan history percakapan di memory instance
  private chatHistory: string[] = []

  private makeChat() {
    return new ChatOpenAI({
      apiKey: openaiConfig.apiKey,
      modelName: openaiConfig.chatModel,
      temperature: openaiConfig.temperature,
    })
  }

  /**
   * Simpan dokumen ke vector store
   * @docs content any
   */
  async storeVector(chunks: any) {
    const vector = await dbVector()
    await vector.addDocuments(chunks)
    return chunks.length
  }

  /**
   * Ambil jawaban dengan mempertahankan konteks dari pertanyaan sebelumnya
   * @param question string
   */
  async retrived(question: string) {
    const vector = await dbVector()
    const retriever = vector.asRetriever({ k: 4 })

    const prompt = ChatPromptTemplate.fromTemplate(`
      Kamu adalah AI helpdesk virtual yang sangat ramah.
      Gunakan konteks di bawah ini untuk menjawab.
      Jika informasi tidak ditemukan, katakan "Maaf, saya tidak tahu.", kecuali kata sapaan.

      ## Chat History
      {history}

      ## Context
      {context}

      ## Question
      {question}
    `)

    const chain = RunnableSequence.from([
      {
        context: (input) =>
          retriever
            .invoke(input.question)
            .then((docs) => docs.map((d) => d.pageContent).join('\n\n')),
        history: (input) => input.history,
        question: (input) => input.question,
      },
      prompt,
      this.makeChat(),
    ])

    const historyStr = this.chatHistory.join('\n')

    const response = await chain.invoke({
      question,
      history: historyStr,
    })

    // Simpan ke history
    this.chatHistory.push(`User: ${question}`)
    this.chatHistory.push(`AI: ${response.content ?? response}`)

    return response
  }
}
