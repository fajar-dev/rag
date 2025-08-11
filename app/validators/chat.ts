import vine from '@vinejs/vine'

export const send = vine.compile(
  vine.object({
    question: vine.string(),
  })
)
