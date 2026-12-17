import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { GraphQLError } from 'graphql';
import {
  describeOperation,
  isGraphqlContext,
} from '../utils/describe-operation';

/**
 * Aspecto de manejo de errores: registra en un único lugar toda excepción
 * de las APIs REST y GraphQL, y conserva la respuesta estándar de NestJS.
 */
@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  /**
   * Registra la excepción y la entrega al protocolo que originó la petición.
   *
   * @param exception - Error capturado.
   * @param host - Contexto de la operación que falló.
   * @returns En GraphQL, el error que se incluirá en `errors`.
   */
  override catch(exception: unknown, host: ArgumentsHost): unknown {
    this.logException(exception, describeOperation(host));

    if (isGraphqlContext(host)) {
      return this.toGraphqlError(exception);
    }

    super.catch(exception, host);
    return undefined;
  }

  /**
   * Traduce la excepción a un error GraphQL con un código acorde a su estado.
   * Los fallos internos no revelan su causa al cliente.
   *
   * @param exception - Error capturado.
   * @returns Error con `extensions.code` y `extensions.status`.
   */
  private toGraphqlError(exception: unknown): GraphQLError {
    const status = this.getStatus(exception);
    const isServerError = status >= 500;

    return new GraphQLError(
      isServerError ? 'Internal server error' : this.extractDetail(exception),
      {
        extensions: {
          code: isServerError ? 'INTERNAL_SERVER_ERROR' : HttpStatus[status],
          status,
        },
      },
    );
  }

  /**
   * @param exception - Error capturado.
   * @returns Código HTTP equivalente; 500 si el error no es de HTTP.
   */
  private getStatus(exception: unknown): number {
    return exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
  }

  /**
   * Usa `warn` para errores del cliente (4xx) y `error` para fallos internos.
   *
   * @param exception - Error capturado.
   * @param operation - Descripción de la operación que falló.
   */
  private logException(exception: unknown, operation: string): void {
    const status = this.getStatus(exception);
    const message = `Fallo: ${operation} -> ${status} ${this.extractDetail(exception)}`;

    if (status >= 500) {
      this.logger.error(
        message,
        exception instanceof Error ? exception.stack : undefined,
      );
      return;
    }
    this.logger.warn(message);
  }

  /**
   * Obtiene el detalle legible del error, incluidos los de validación.
   *
   * @param exception - Error capturado.
   * @returns Texto descriptivo del error.
   */
  private extractDetail(exception: unknown): string {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (typeof response === 'object' && 'message' in response) {
        return [response.message].flat().join('; ');
      }
    }
    return exception instanceof Error ? exception.message : String(exception);
  }
}
