interface AnswerSerializersInterface {
  answer: string
}

export default class AnswerSerializers {
  async single(result: any): Promise<AnswerSerializersInterface> {
    return {
      answer: result.lc_kwargs.content,
    }
  }
}
