import { NotFound } from '../../domain/errors/Errors'

export function parseId(value: string | string[] | undefined): number {
  const text = Array.isArray(value) ? value[0] : value
  const id = Number(text)
  if (!text || !Number.isInteger(id) || id <= 0) {
    throw new NotFound('Registro não encontrado.')
  }
  return id
}
