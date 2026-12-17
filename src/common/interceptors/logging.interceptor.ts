import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { describeOperation } from '../utils/describe-operation';

/**
 * Aspecto de registro: envuelve cada operación REST y GraphQL para anotar
 * su inicio, su finalización y cuánto tardó, sin tocar la lógica de negocio.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  /**
   * Registra el antes y el después de la operación interceptada.
   * Los fallos los registra `AllExceptionsFilter`.
   *
   * @param context - Contexto de la operación.
   * @param next - Continuación hacia el controlador o resolver.
   * @returns El mismo flujo de respuesta, sin modificarlo.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const operation = describeOperation(context);
    const startedAt = Date.now();
    this.logger.log(`Inicio: ${operation}`);

    return next
      .handle()
      .pipe(
        tap(() =>
          this.logger.log(`Éxito: ${operation} (${Date.now() - startedAt} ms)`),
        ),
      );
  }
}
