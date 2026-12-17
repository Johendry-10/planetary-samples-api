import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { CreateSampleDto } from './dto/create-sample.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from './enums/sample.enums';

/** Datos semilla iniciales para poblar el almacenamiento en el primer arranque. */
const INITIAL_SEED_SAMPLES: Sample[] = [
  {
    id: 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
    title: 'Basalto Luminiscente Alpha-01',
    description:
      'Fragmento mineral con emisión gamma constante hallado cerca de una fisura térmica.',
    status: SampleStatus.QUARANTINED,
    properties: [SampleProperty.RADIOACTIVE, SampleProperty.CRYSTALLINE],
    collectedAt: '2026-12-09T14:30:00.000Z',
    sector: ExplorationSector.NORTH_CRATER,
  },
  {
    id: 'b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e',
    title: 'Espora Micelial Subterránea',
    description:
      'Colonia celular bioluminiscente capaz de metabolizar sulfatos sin luz solar.',
    status: SampleStatus.SCANNING,
    properties: [SampleProperty.ORGANIC],
    collectedAt: '2026-12-10T09:15:00.000Z',
    sector: ExplorationSector.ALPHA_SUBSOIL,
  },
  {
    id: 'c3d4e5f6-a7b8-4c9d-ae0f-2a3b4c5d6e7f',
    title: 'Cristal Presurizado de Metano',
    description:
      'Estructura hexagonal inestable que sublima al reducirse la presión atmosférica.',
    status: SampleStatus.CATALOGED,
    properties: [SampleProperty.CRYSTALLINE, SampleProperty.VOLATILE],
    collectedAt: '2026-12-11T18:45:00.000Z',
    sector: ExplorationSector.ABYSSAL_ZONE,
  },
];

/**
 * Servicio de dominio encargado de gestionar el ciclo de vida CRUD
 * de las muestras geológicas y anomalías biológicas.
 */
@Injectable()
export class SamplesService implements OnModuleInit {
  private readonly storagePath = join(process.cwd(), 'data', 'samples.json');
  private samples: Sample[] = [];

  /**
   * Inicializa el almacenamiento local cargando las muestras guardadas
   * o creando el archivo JSON con datos semilla si aún no existe.
   */
  async onModuleInit(): Promise<void> {
    await this.loadOrSeedStorage();
  }

  /**
   * Devuelve el listado de muestras, con filtrado opcional por sector y estado.
   *
   * @param sector - Sector de exploración opcional para filtrar resultados.
   * @param status - Estado actual opcional para filtrar resultados.
   * @returns Arreglo de muestras que cumplen con los criterios indicados.
   */
  findAll(sector?: ExplorationSector, status?: SampleStatus): Sample[] {
    return this.samples.filter((sample) => {
      const matchesSector = !sector || sample.sector === sector;
      const matchesStatus = !status || sample.status === status;
      return matchesSector && matchesStatus;
    });
  }

  /**
   * Busca una muestra específica por su identificador único.
   *
   * @param id - UUID de la muestra buscada.
   * @returns La muestra encontrada.
   * @throws NotFoundException Si no existe una muestra con el ID indicado.
   */
  findOne(id: string): Sample {
    const index = this.findSampleIndexOrFail(id);
    return this.samples[index];
  }

  /**
   * Crea una nueva muestra, genera su UUID y la persiste en almacenamiento local.
   *
   * @param createSampleDto - Datos validados para la nueva muestra.
   * @returns La muestra recién creada.
   */
  async create(createSampleDto: CreateSampleDto): Promise<Sample> {
    const newSample: Sample = {
      id: randomUUID(),
      title: createSampleDto.title.trim(),
      description: createSampleDto.description.trim(),
      status: createSampleDto.status ?? SampleStatus.QUARANTINED,
      properties: createSampleDto.properties,
      collectedAt: createSampleDto.collectedAt ?? new Date().toISOString(),
      sector: createSampleDto.sector,
    };

    this.samples.push(newSample);
    await this.persistSamples();
    return newSample;
  }

  /**
   * Actualiza parcialmente los campos de una muestra existente.
   *
   * @param id - UUID de la muestra a modificar.
   * @param updateSampleDto - Campos validados a actualizar.
   * @returns La muestra actualizada.
   * @throws NotFoundException Si la muestra no existe.
   */
  async update(id: string, updateSampleDto: UpdateSampleDto): Promise<Sample> {
    const index = this.findSampleIndexOrFail(id);
    const existingSample = this.samples[index];

    // Un campo enviado como `null` se ignora para no borrar datos obligatorios.
    const changes = Object.fromEntries(
      Object.entries(updateSampleDto).filter(([, value]) => value != null),
    ) as UpdateSampleDto;

    const updatedSample: Sample = {
      ...existingSample,
      ...changes,
      title: updateSampleDto.title?.trim() ?? existingSample.title,
      description:
        updateSampleDto.description?.trim() ?? existingSample.description,
      id: existingSample.id,
    };

    this.samples[index] = updatedSample;
    await this.persistSamples();
    return updatedSample;
  }

  /**
   * Elimina una muestra del catálogo y actualiza el almacenamiento local.
   *
   * @param id - UUID de la muestra a eliminar.
   * @returns La muestra que fue eliminada (útil para respuestas REST y GraphQL).
   * @throws NotFoundException Si la muestra no existe.
   */
  async remove(id: string): Promise<Sample> {
    const index = this.findSampleIndexOrFail(id);
    const [removedSample] = this.samples.splice(index, 1);
    await this.persistSamples();
    return removedSample;
  }

  /**
   * Localiza el índice de una muestra por su ID o lanza una excepción HTTP 404.
   *
   * @param id - UUID de la muestra.
   * @returns Índice numérico dentro del arreglo en memoria.
   * @throws NotFoundException Si el registro no existe.
   */
  private findSampleIndexOrFail(id: string): number {
    const index = this.samples.findIndex((sample) => sample.id === id);
    if (index === -1) {
      throw new NotFoundException(`Muestra con ID "${id}" no encontrada.`);
    }
    return index;
  }

  /**
   * Lee el archivo JSON de muestras desde disco o genera los datos iniciales.
   */
  private async loadOrSeedStorage(): Promise<void> {
    try {
      const rawData = await readFile(this.storagePath, 'utf-8');
      this.samples = JSON.parse(rawData) as Sample[];
    } catch {
      this.samples = [...INITIAL_SEED_SAMPLES];
      await this.persistSamples();
    }
  }

  /**
   * Escribe el estado actual de las muestras en el archivo JSON local.
   */
  private async persistSamples(): Promise<void> {
    await mkdir(dirname(this.storagePath), { recursive: true });
    await writeFile(
      this.storagePath,
      JSON.stringify(this.samples, null, 2),
      'utf-8',
    );
  }
}
