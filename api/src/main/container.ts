import { CitiesDrizzle, SportsDrizzle } from '../infrastructure/database/repositories/CatalogDrizzle'
import { RegistrationsDrizzle } from '../infrastructure/database/repositories/RegistrationsDrizzle'
import { NotificationsDrizzle } from '../infrastructure/database/repositories/NotificationsDrizzle'
import { MatchesDrizzle } from '../infrastructure/database/repositories/MatchesDrizzle'
import { UsersDrizzle } from '../infrastructure/database/repositories/UsersDrizzle'
import { PasswordHasher } from '../infrastructure/auth/PasswordHasher'
import { TokenProvider } from '../infrastructure/auth/TokenProvider'
import { SpotService } from '../application/services/SpotService'
import { AuthenticateUser, DeleteAccount, GetProfile, ListUsers, RegisterUser } from '../application/use-cases/Users'
import { CancelMatch, CreateMatch, CreateRecurringMatches, GetMatch, ListCalendar, MatchQuery, SearchMatches } from '../application/use-cases/Matches'
import { CancelRegistration, JoinMatch } from '../application/use-cases/Registrations'
import { ListCities, ListNotifications, ListSports, MarkNotificationAsRead } from '../application/use-cases/Queries'
import {
  AuthController,
  CalendarController,
  CatalogController,
  MatchController,
  NotificationController,
  RegistrationController,
  UserController,
} from '../presentation/http/controllers/controllers'

export function createContainer() {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('Defina JWT_SECRET.')

  const users = new UsersDrizzle()
  const cities = new CitiesDrizzle()
  const sports = new SportsDrizzle()
  const matches = new MatchesDrizzle()
  const registrations = new RegistrationsDrizzle()
  const notifications = new NotificationsDrizzle()
  const passwords = new PasswordHasher()
  const tokens = new TokenProvider(secret)
  const spots = new SpotService(registrations, notifications, sports, matches)
  const queries = new MatchQuery(matches, sports, users, registrations)

  const controllers = {
    auth: new AuthController(
      new RegisterUser(users, cities, passwords, tokens),
      new AuthenticateUser(users, cities, passwords, tokens),
    ),
    catalog: new CatalogController(new ListCities(cities), new ListSports(sports)),
    matches: new MatchController(
      new CreateMatch(matches, sports, users, registrations, queries),
      new CreateRecurringMatches(matches, sports, users, queries),
      new SearchMatches(queries),
      new GetMatch(queries),
      new CancelMatch(matches, users, spots, queries),
    ),
    registrations: new RegistrationController(
      new JoinMatch(matches, registrations, users, queries),
      new CancelRegistration(matches, registrations, users, spots, queries),
    ),
    calendar: new CalendarController(new ListCalendar(queries)),
    notifications: new NotificationController(
      new ListNotifications(notifications),
      new MarkNotificationAsRead(notifications),
    ),
    users: new UserController(
      new GetProfile(users, cities),
      new ListUsers(users, cities),
      new DeleteAccount(users, matches, registrations, spots),
    ),
  }

  return { tokens, controllers }
}

export type Container = ReturnType<typeof createContainer>
