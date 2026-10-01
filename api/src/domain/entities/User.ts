export type UserRole = 'user' | 'admin'

export class User {
  constructor(
    readonly id: number,
    readonly name: string,
    readonly phone: string,
    readonly email: string,
    readonly passwordHash: string,
    readonly role: UserRole,
    readonly cityId: number,
    readonly registeredAt: Date,
  ) {}

  isAdmin(): boolean {
    return this.role === 'admin'
  }
}
