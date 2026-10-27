import { z } from 'zod'

const optionalText = z
  .string()
  .trim()
  .optional()
  .or(z.literal(''))
  .transform((value) => (value ? value : undefined))

export const registerSchema = z.object({
  name: z.string().trim().min(3, 'Informe o nome completo.').max(100),
  phone: z.string().trim().min(8, 'Informe o celular.').max(20),
  email: z.string().trim().email('E-mail inválido.').max(150),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.').max(100),
  cityId: z.number({ required_error: 'Escolha uma cidade.' }).int().positive('Escolha uma cidade.'),
})

export const loginSchema = z.object({
  email: z.string().trim().email('E-mail inválido.'),
  password: z.string().min(1, 'Informe a senha.'),
})

export const createMatchSchema = z.object({
  sportId: z.number({ required_error: 'Escolha um esporte.' }).int().positive('Escolha um esporte.'),
  location: z.string().trim().min(3, 'Informe o local.').max(200),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido.'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido.'),
  minPlayers: z.number().int().positive('A quantidade mínima deve ser pelo menos 1.'),
  maxPlayers: z.number().int().positive('A quantidade máxima deve ser pelo menos 1.'),
  priceType: z.enum(['fixed', 'variable', 'free']),
  totalPrice: z.number().min(0, 'O valor não pode ser negativo.').nullable().optional(),
  pricePerPerson: z.number().min(0, 'O valor não pode ser negativo.').nullable().optional(),
  inviteLink: z.string().trim().max(500).nullable().optional(),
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
  sportId: z.preprocess((value) => (value === '' ? undefined : value), z.coerce.number().int().positive().optional()),
  location: optionalText,
  startDate: optionalDate,
  endDate: optionalDate,
  startTime: optionalTime,
  endTime: optionalTime,
  price: z.preprocess((value) => (value === '' ? undefined : value), z.coerce.number().min(0).optional()),
})
