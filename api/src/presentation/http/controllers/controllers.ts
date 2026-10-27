import type { Request, Response } from 'express'
import type { AuthenticateUser, DeleteAccount, ListUsers, GetProfile, RegisterUser } from '../../../application/use-cases/Users'
import type { CancelMatch, CreateMatch, CreateRecurringMatches, GetMatch, ListCalendar, SearchMatches } from '../../../application/use-cases/Matches'
import type { CancelRegistration, JoinMatch } from '../../../application/use-cases/Registrations'
import type { ListCities, ListNotifications, ListSports, MarkNotificationAsRead } from '../../../application/use-cases/Queries'
import { createMatchSchema, createRecurringMatchSchema, joinMatchSchema, loginSchema, registerSchema, searchSchema } from '../schemas'
import { parseId } from '../parameters'
import { asyncHandler } from '../asyncHandler'

export class AuthController {
  constructor(
    private readonly registerUser: RegisterUser,
    private readonly authenticateUser: AuthenticateUser,
  ) {}

  register = asyncHandler(async (req: Request, res: Response) => {
    const data = registerSchema.parse(req.body)
    res.status(201).json(await this.registerUser.execute(data))
  })

  login = asyncHandler(async (req: Request, res: Response) => {
    const data = loginSchema.parse(req.body)
    res.json(await this.authenticateUser.execute(data.email, data.password))
  })
}

export class CatalogController {
  constructor(
    private readonly listCities: ListCities,
    private readonly listSports: ListSports,
  ) {}

  cities = asyncHandler(async (_req: Request, res: Response) => {
    res.json(await this.listCities.execute())
  })

  sports = asyncHandler(async (_req: Request, res: Response) => {
    res.json(await this.listSports.execute())
  })
}

export class MatchController {
  constructor(
    private readonly createMatch: CreateMatch,
    private readonly createRecurringMatches: CreateRecurringMatches,
    private readonly searchMatches: SearchMatches,
    private readonly getMatch: GetMatch,
    private readonly cancelMatch: CancelMatch,
  ) {}

  create = asyncHandler(async (req: Request, res: Response) => {
    const data = createMatchSchema.parse(req.body)
    const detail = await this.createMatch.execute(
      {
        organizerId: req.user!.id,
        sportId: data.sportId,
        location: data.location,
        date: data.date,
        time: data.time,
        endTime: data.endTime,
        minPlayers: data.minPlayers,
        maxPlayers: data.maxPlayers,
        priceType: data.priceType,
        totalPrice: data.totalPrice ?? null,
        pricePerPerson: data.pricePerPerson ?? null,
        inviteLink: data.inviteLink ?? null,
        joining: data.joining ?? true,
      },
      req.user!.id,
    )
    res.status(201).json(detail)
  })

  createRecurring = asyncHandler(async (req: Request, res: Response) => {
    const data = createRecurringMatchSchema.parse(req.body)
    const detail = await this.createRecurringMatches.execute(
      {
        organizerId: req.user!.id,
        sportId: data.sportId,
        location: data.location,
        date: data.date,
        time: data.time,
        endTime: data.endTime,
        minPlayers: data.minPlayers,
        maxPlayers: data.maxPlayers,
        priceType: data.priceType,
        totalPrice: data.totalPrice ?? null,
        pricePerPerson: data.pricePerPerson ?? null,
        inviteLink: data.inviteLink ?? null,
        joining: data.joining ?? true,
        until: data.until,
        interval: data.interval,
      },
      req.user!.id,
    )
    res.status(201).json(detail)
  })

  search = asyncHandler(async (req: Request, res: Response) => {
    const filter = searchSchema.parse(req.query)
    res.json(
      await this.searchMatches.execute({
        sportId: filter.sportId,
        location: filter.location,
        startDate: filter.startDate,
        endDate: filter.endDate,
        startTime: filter.startTime,
        endTime: filter.endTime,
        price: filter.price,
      }),
    )
  })

  get = asyncHandler(async (req: Request, res: Response) => {
    res.json(await this.getMatch.execute(parseId(req.params.id), req.user?.id))
  })

  cancel = asyncHandler(async (req: Request, res: Response) => {
    res.json(await this.cancelMatch.execute(parseId(req.params.id), req.user!.id))
  })
}

export class RegistrationController {
  constructor(
    private readonly joinMatch: JoinMatch,
    private readonly cancelRegistration: CancelRegistration,
  ) {}

  create = asyncHandler(async (req: Request, res: Response) => {
    const data = joinMatchSchema.parse(req.body ?? {})
    const detail = await this.joinMatch.execute(parseId(req.params.id), req.user!.id, data.asWaitlist ?? false)
    res.status(201).json(detail)
  })

  cancel = asyncHandler(async (req: Request, res: Response) => {
    res.json(await this.cancelRegistration.execute(parseId(req.params.id), req.user!.id))
  })
}

export class CalendarController {
  constructor(private readonly listCalendar: ListCalendar) {}

  list = asyncHandler(async (req: Request, res: Response) => {
    res.json(await this.listCalendar.execute(req.user!.id))
  })
}

export class NotificationController {
  constructor(
    private readonly listNotifications: ListNotifications,
    private readonly markAsRead: MarkNotificationAsRead,
  ) {}

  list = asyncHandler(async (req: Request, res: Response) => {
    res.json(await this.listNotifications.execute(req.user!.id))
  })

  markRead = asyncHandler(async (req: Request, res: Response) => {
    res.json(await this.markAsRead.execute(parseId(req.params.id), req.user!.id))
  })
}

export class UserController {
  constructor(
    private readonly getProfile: GetProfile,
    private readonly listUsers: ListUsers,
    private readonly deleteAccount: DeleteAccount,
  ) {}

  me = asyncHandler(async (req: Request, res: Response) => {
    res.json(await this.getProfile.execute(req.user!.id))
  })

  deleteMe = asyncHandler(async (req: Request, res: Response) => {
    await this.deleteAccount.execute(req.user!.id, req.user!.role, req.user!.id)
    res.status(204).send()
  })

  list = asyncHandler(async (_req: Request, res: Response) => {
    res.json(await this.listUsers.execute())
  })

  delete = asyncHandler(async (req: Request, res: Response) => {
    await this.deleteAccount.execute(req.user!.id, req.user!.role, parseId(req.params.id))
    res.status(204).send()
  })
}
