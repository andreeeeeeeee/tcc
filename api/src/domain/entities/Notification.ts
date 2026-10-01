export type NotificationType = 'match_cancelled' | 'withdrawal' | 'spot_available'

export class Notification {
  constructor(
    readonly id: number,
    readonly userId: number,
    readonly matchId: number | null,
    readonly type: NotificationType,
    readonly message: string,
    public read: boolean,
    readonly sentAt: Date,
  ) {}

  markAsRead(): void {
    this.read = true
  }
}
