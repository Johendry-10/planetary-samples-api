import { ArgumentsHost } from '@nestjs/common';
import { GqlArgumentsHost, GqlContextType } from '@nestjs/graphql';
import type { GraphQLResolveInfo } from 'graphql';
import type { Request } from 'express';

/**
 * Indica si la ejecución actual proviene de la API GraphQL.
 *
 * @param host - Contexto de ejecución de NestJS.
 */
export function isGraphqlContext(host: ArgumentsHost): boolean {
  return host.getType<GqlContextType>() === 'graphql';
}

/**
 * Describe la operación en curso para identificarla en los logs.
 * No incluye el cuerpo ni los argumentos, para no registrar datos de entrada.
 *
 * @param host - Contexto de ejecución de NestJS.
 * @returns Por ejemplo `REST GET /samples` o `GraphQL query samples`.
 */
export function describeOperation(host: ArgumentsHost): string {
  if (isGraphqlContext(host)) {
    const info = GqlArgumentsHost.create(host).getInfo<GraphQLResolveInfo>();
    return `GraphQL ${info.operation.operation} ${info.fieldName}`;
  }

  const request = host.switchToHttp().getRequest<Request>();
  return `REST ${request.method} ${request.originalUrl}`;
}
