import type { HttpContext } from '@adonisjs/core/http'
import { inject } from '@adonisjs/core'
import { RagService } from '#services/rag_service'
import Response from '#helpers/response'
import { send } from '#validators/chat'
import AnswerSerializers from '../serializers/answer_serializers.js'

@inject()
export default class ChatsController {
  constructor(
    private ragService: RagService,
    private answerSerializers: AnswerSerializers
  ) {}

  async ask({ response, request }: HttpContext) {
    const payload = await request.validateUsing(send)
    const result = await this.ragService.retrived(payload.question)
    return Response.ok(
      response,
      await this.answerSerializers.single(result),
      'Result retrieved successfully'
    )
  }
}
