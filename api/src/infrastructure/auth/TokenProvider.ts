import jwt from 'jsonwebtoken'
import type { UserRole } from '../../domain/entities/User'
import type { TokenProvider as TokenProviderPort } from '../../application/ports/security'

export class TokenProvider implements TokenProviderPort {
  constructor(private readonly secret: string) {}

  issue(user: { id: number; role: UserRole }): string {
    return jwt.sign({ sub: String(user.id), role: user.role }, this.secret, {
      expiresIn: 60 * 60 * 24 * 7,
    })
  }

  verify(token: string): { id: number; role: UserRole } {
    const payload = jwt.verify(token, this.secret) as { sub: string; role: UserRole }
    return { id: Number(payload.sub), role: payload.role }
  }
}
