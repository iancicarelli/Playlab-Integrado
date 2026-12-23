const APARATO = { camara: 'la cámara', microfono: 'el micrófono' }

const MENSAJES = {
  denegado: (d) =>
    `No hay permiso para usar ${APARATO[d]}. Actívalo en el candado de la barra de direcciones y vuelve a intentar.`,
  'sin-dispositivo': (d) =>
    `No se encontró ${APARATO[d]}. Revisa la conexión o elige otro control.`,
  ocupado: (d) => `Otra aplicación está usando ${APARATO[d]}. Ciérrala y vuelve a intentar.`,
  desconectado: (d) => `Se perdió la conexión con ${APARATO[d]}.`,
  'no-compatible': (d) =>
    `Este navegador no permite usar ${APARATO[d]} aquí. Hace falta un navegador actual y una dirección con HTTPS.`,
  carga: () =>
    'No se pudo cargar el reconocimiento de gestos. Revisa tu conexión y vuelve a intentar.',
  'sin-palabras': () =>
    'Este navegador no reconoce palabras. Prueba con Chrome, Edge o Safari, o elige otro control.',
  'servicio-de-voz': () =>
    'El servicio de voz del navegador no responde. Revisa tu conexión o elige otro control.',
  desconocido: (d) => `No se pudo iniciar ${APARATO[d]}. Vuelve a intentar o elige otro control.`,
}

const CODIGO_POR_NOMBRE = {
  NotAllowedError: 'denegado',
  SecurityError: 'denegado',
  NotFoundError: 'sin-dispositivo',
  OverconstrainedError: 'sin-dispositivo',
  NotReadableError: 'ocupado',
  AbortError: 'ocupado',
}

/** Error con un mensaje listo para mostrar al jugador. */
export default class ErrorDeControl extends Error {
  /**
   * @param {string} codigo - clave de MENSAJES
   * @param {'camara'|'microfono'} dispositivo
   */
  constructor(codigo, dispositivo, causa) {
    super(MENSAJES[codigo](dispositivo), { cause: causa })
    this.name = 'ErrorDeControl'
    this.codigo = codigo
  }

  /** Traduce los errores del navegador; los propios pasan sin cambios. */
  static desde(error, dispositivo) {
    if (error instanceof ErrorDeControl) return error
    return new ErrorDeControl(CODIGO_POR_NOMBRE[error?.name] ?? 'desconocido', dispositivo, error)
  }
}
