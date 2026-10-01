export class ApplicationError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
  ) {
    super(message)
    this.name = new.target.name
  }
}

export class EmailAlreadyRegistered extends ApplicationError {
  constructor() {
    super('E-mail já cadastrado.', 409)
  }
}

export class InvalidCredentials extends ApplicationError {
  constructor() {
    super('E-mail ou senha inválidos.', 401)
  }
}

export class NotFound extends ApplicationError {
  constructor(message = 'Registro não encontrado.') {
    super(message, 404)
  }
}

export class ForbiddenError extends ApplicationError {
  constructor() {
    super('Sem permissão para esta ação.', 403)
  }
}

export class BusinessRuleError extends ApplicationError {
  constructor(message: string) {
    super(message, 422)
  }
}

export class UnauthenticatedError extends ApplicationError {
  constructor() {
    super('Não autenticado.', 401)
  }
}
