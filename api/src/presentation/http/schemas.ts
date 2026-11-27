import { z } from 'zod'
import { MAX_MONEY, MAX_PG_INTEGER, MONEY_LIMIT_MESSAGE, PLAYER_LIMIT_MESSAGE } from '../../domain/entities/Match'

const optionalText = z
  .string()
  .trim()
  .optional()
  .or(z.literal(''))
  .transform((value) => (value ? value : undefined))

export const registerSchema = z.object({
  name: z.string().trim().min(3, 'Informe o nome completo.').max(100, 'O nome deve ter no máximo 100 caracteres.'),
  phone: z.string().trim().min(8, 'Informe o celular.').max(20, 'O celular deve ter no máximo 20 caracteres.'),
  email: z.string().trim().email('E-mail inválido.').max(150, 'O e-mail deve ter no máximo 150 caracteres.'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.').max(100, 'A senha deve ter no máximo 100 caracteres.'),
  cityId: z
    .number({ required_error: 'Escolha uma cidade.' })
    .int()
    .positive('Escolha uma cidade.')
    .max(MAX_PG_INTEGER, 'A cidade informada está fora do limite aceito.'),
})

export const loginSchema = z.object({
  email: z.string().trim().email('E-mail inválido.'),
  password: z.string().min(1, 'Informe a senha.'),
})

const money = z
  .number()
  .min(0, 'O valor não pode ser negativo.')
  .max(MAX_MONEY, MONEY_LIMIT_MESSAGE)

const playerCount = (message: string) =>
  z.number().int().positive(message).max(MAX_PG_INTEGER, PLAYER_LIMIT_MESSAGE)

export const createMatchSchema = z.object({
  sportId: z
    .number({ required_error: 'Escolha um esporte.' })
    .int()
    .positive('Escolha um esporte.')
    .max(MAX_PG_INTEGER, 'O esporte informado está fora do limite aceito.'),
  location: z.string().trim().min(3, 'Informe o local.').max(200, 'O local deve ter no máximo 200 caracteres.'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido.'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido.'),
  minPlayers: playerCount('A quantidade mínima deve ser pelo menos 1.'),
  maxPlayers: playerCount('A quantidade máxima deve ser pelo menos 1.'),
  priceType: z.enum(['fixed', 'variable', 'free']),
  totalPrice: money.nullable().optional(),
  pricePerPerson: money.nullable().optional(),
  inviteLink: z.string().trim().max(500, 'O link deve ter no máximo 500 caracteres.').nullable().optional(),
  joining: z.boolean().optional(),
})

export const createRecurringMatchSchema = createMatchSchema.extend({
  until: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.'),
  interval: z.enum(['daily', 'weekly', 'biweekly', 'monthly']),
})

export const joinMatchSchema = z.object({
  asWaitlist: z.boolean().optional(),
})

const optionalDate = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.').optional(),
)

const optionalTime = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido.').optional(),
)

export const searchSchema = z.object({
  sportId: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.coerce
      .number()
      .int()
      .positive()
      .max(MAX_PG_INTEGER, 'O esporte informado está fora do limite aceito.')
      .optional(),
  ),
  location: optionalText,
  startDate: optionalDate,
  endDate: optionalDate,
  startTime: optionalTime,
  endTime: optionalTime,
  price: z.preprocess((value) => (value === '' ? undefined : value), z.coerce.number().min(0).optional()),
})
