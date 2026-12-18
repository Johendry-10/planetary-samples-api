import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateSampleDto } from './dto/create-sample.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import { ExplorationSector, SampleStatus } from './enums/sample.enums';
import { SamplesService } from './samples.service';

/**
 * Controlador REST para consultar, crear, editar y eliminar muestras planetarias.
 * Expone los endpoints bajo la ruta base `/samples`.
 */
@Controller('samples')
export class SamplesController {
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Obtiene todas las muestras registradas, con filtros opcionales por sector o estado.
   *
   * @param sector - Filtro opcional por sector de exploración.
   * @param status - Filtro opcional por estado actual.
   * @returns Lista de muestras encontradas.
   */
  @Get()
  findAll(
    @Query('sector', new ParseEnumPipe(ExplorationSector, { optional: true }))
    sector?: ExplorationSector,
    @Query('status', new ParseEnumPipe(SampleStatus, { optional: true }))
    status?: SampleStatus,
  ): Sample[] {
    return this.samplesService.findAll(sector, status);
  }

  /**
   * Consulta una muestra individual por su UUID.
   *
   * @param id - Identificador UUID v4 de la muestra.
   * @returns La muestra solicitada.
   */
  @Get(':id')
  findOne(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Registra una nueva muestra geológica o anomalía biológica.
   *
   * @param createSampleDto - Cuerpo validado de la nueva muestra.
   * @returns La muestra creada con estado HTTP 201.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createSampleDto: CreateSampleDto): Promise<Sample> {
    return this.samplesService.create(createSampleDto);
  }

  /**
   * Edita parcialmente los datos de una muestra existente.
   *
   * @param id - Identificador UUID v4 de la muestra.
   * @param updateSampleDto - Campos a modificar.
   * @returns La muestra con los cambios aplicados.
   */
  @Patch(':id')
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() updateSampleDto: UpdateSampleDto,
  ): Promise<Sample> {
    return this.samplesService.update(id, updateSampleDto);
  }

  /**
   * Elimina permanentemente una muestra del catálogo.
   *
   * @param id - Identificador UUID v4 de la muestra.
   * @returns Confirmación junto con los datos de la muestra eliminada.
   */
  @Delete(':id')
  remove(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<Sample> {
    return this.samplesService.remove(id);
  }
}
