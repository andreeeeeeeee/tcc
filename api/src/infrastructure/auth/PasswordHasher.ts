import bcrypt from 'bcryptjs'
import type { PasswordHasher as PasswordHasherPort } from '../../application/ports/security'

export class PasswordHasher implements PasswordHasherPort {
  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, 10)
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash)
  }
}
