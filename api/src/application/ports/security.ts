import type { UserRole } from '../../domain/entities/User'

export interface PasswordHasher {
  hash(password: string): Promise<string>
  compare(password: string, hash: string): Promise<boolean>
}

export interface TokenProvider {
  issue(user: { id: number; role: UserRole }): string
  verify(token: string): { id: number; role: UserRole }
}
