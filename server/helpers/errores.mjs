/** Error con código HTTP: el router lo convierte en la respuesta de error. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
