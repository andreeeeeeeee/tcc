export type RegistrationStatus = 'confirmed' | 'waitlist' | 'cancelled'

export class Registration {
  constructor(
    readonly id: number,
    readonly userId: number,
    readonly matchId: number,
    public status: RegistrationStatus,
    readonly registeredAt: Date,
    public cancelledAt: Date | null,
  ) {}

  isActive(): boolean {
    return this.status !== 'cancelled'
  }

  cancel(when: Date): void {
    this.status = 'cancelled'
    this.cancelledAt = when
  }

  confirm(): void {
    this.status = 'confirmed'
    this.cancelledAt = null
  }
}
