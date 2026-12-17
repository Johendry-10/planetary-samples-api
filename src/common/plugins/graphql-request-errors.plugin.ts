import type {
  ApolloServerPlugin,
  BaseContext,
  GraphQLRequestListener,
} from '@apollo/server';
import { Plugin } from '@nestjs/apollo';
import { Logger } from '@nestjs/common';

/**
 * Registra las peticiones GraphQL rechazadas antes de llegar a un resolver
 * (sintaxis inválida, campos o valores que no existen en el esquema).
 */
@Plugin()
export class GraphqlRequestErrorsPlugin implements ApolloServerPlugin {
  private readonly logger = new Logger(GraphqlRequestErrorsPlugin.name);

  /** Se suscribe a los errores de cada petición GraphQL. */
  async requestDidStart(): Promise<GraphQLRequestListener<BaseContext>> {
    return {
      didEncounterErrors: async ({ errors }) => {
        // Los errores con `path` vienen de un resolver y ya los registra el filtro.
        errors
          .filter((error) => !error.path)
          .forEach((error) =>
            this.logger.warn(`Petición GraphQL rechazada: ${error.message}`),
          );
      },
    };
  }
}
