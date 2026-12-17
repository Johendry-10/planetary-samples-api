import { ConsoleLogger, LogLevel } from '@nestjs/common';
import { appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { stripVTControlCharacters } from 'node:util';

/** Carpeta de logs del servidor (excluida del repositorio en `.gitignore`). */
const LOG_DIRECTORY = join(process.cwd(), 'logs');

/** Archivo donde se acumulan los registros del servidor. */
const LOG_FILE = join(LOG_DIRECTORY, 'server.log');

/**
 * Logger que, además de escribir en consola con el formato de NestJS,
 * guarda una copia de cada registro en `logs/server.log`.
 */
export class FileLogger extends ConsoleLogger {
  constructor() {
    super();
    mkdirSync(LOG_DIRECTORY, { recursive: true });
  }

  protected override formatMessage(
    logLevel: LogLevel,
    message: unknown,
    pidMessage: string,
    formattedLogLevel: string,
    contextMessage: string,
    timestampDiff: string,
  ): string {
    const line = super.formatMessage(
      logLevel,
      message,
      pidMessage,
      formattedLogLevel,
      contextMessage,
      timestampDiff,
    );
    this.writeToFile(line);
    return line;
  }

  protected override printStackTrace(stack: string): void {
    super.printStackTrace(stack);
    if (stack) {
      this.writeToFile(`${stack}\n`);
    }
  }

  /**
   * Añade texto al archivo de logs, sin los códigos de color de la consola.
   *
   * @param text - Texto a registrar.
   */
  private writeToFile(text: string): void {
    appendFileSync(LOG_FILE, stripVTControlCharacters(text));
  }
}
