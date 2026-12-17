import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateSampleDto } from '../dto/create-sample.dto';
import { UpdateSampleDto } from '../dto/update-sample.dto';
import { Sample } from '../entities/sample.entity';
import { ExplorationSector, SampleStatus } from '../enums/sample.enums';
import { SamplesService } from '../samples.service';

/**
 * Resolver GraphQL de muestras planetarias.
 * Reutiliza `SamplesService`, la misma lógica de negocio que usa la API REST.
 */
@Resolver(() => Sample)
export class SamplesResolver {
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Lista las muestras, con filtros opcionales.
   *
   * @param sector - Sector de exploración por el cual filtrar.
   * @param status - Estado por el cual filtrar.
   * @returns Muestras que cumplen los filtros.
   */
  @Query(() => [Sample], { name: 'samples' })
  findAll(
    @Args('sector', { type: () => ExplorationSector, nullable: true })
    sector?: ExplorationSector,
    @Args('status', { type: () => SampleStatus, nullable: true })
    status?: SampleStatus,
  ): Sample[] {
    return this.samplesService.findAll(sector, status);
  }

  /**
   * Consulta una muestra por su identificador.
   *
   * @param id - UUID v4 de la muestra.
   * @returns La muestra solicitada.
   */
  @Query(() => Sample, { name: 'sample' })
  findOne(
    @Args('id', { type: () => ID }, new ParseUUIDPipe({ version: '4' }))
    id: string,
  ): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Registra una nueva muestra.
   *
   * @param input - Datos validados de la muestra.
   * @returns La muestra creada.
   */
  @Mutation(() => Sample)
  createSample(@Args('input') input: CreateSampleDto): Promise<Sample> {
    return this.samplesService.create(input);
  }

  /**
   * Edita parcialmente una muestra existente.
   *
   * @param id - UUID v4 de la muestra.
   * @param input - Campos a modificar.
   * @returns La muestra actualizada.
   */
  @Mutation(() => Sample)
  updateSample(
    @Args('id', { type: () => ID }, new ParseUUIDPipe({ version: '4' }))
    id: string,
    @Args('input') input: UpdateSampleDto,
  ): Promise<Sample> {
    return this.samplesService.update(id, input);
  }

  /**
   * Elimina una muestra del catálogo.
   *
   * @param id - UUID v4 de la muestra.
   * @returns La muestra eliminada.
   */
  @Mutation(() => Sample)
  removeSample(
    @Args('id', { type: () => ID }, new ParseUUIDPipe({ version: '4' }))
    id: string,
  ): Promise<Sample> {
    return this.samplesService.remove(id);
  }
}
