import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { VehicleService } from './vehicle.service';
import { CreateMakeDto, CreateModelDto, GetMakesQueryDto, GetModelsQueryDto, UpdateMakeDto, UpdateModelDto, } from './dto/vehicle.dto';
import { RoleEnum } from '../../common/enums/role.enum';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guard';

@Controller('vehicles/catalog')
export class VehicleCatalogController {
  constructor(private readonly vehicleService: VehicleService) {}

  @Get('makes')
  findAllMakes(@Query() query: GetMakesQueryDto) {
    return this.vehicleService.findAllMakes(query);
  }

  @Get('makes-with-models')
  findAllMakesWithModels(@Query() query: GetMakesQueryDto) {
    return this.vehicleService.findAllMakesWithModels(query);
  }

  @Post('makes')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(RoleEnum.ADMIN)
  createMake(@Body() createMakeDto: CreateMakeDto) {
    return this.vehicleService.createMake(createMakeDto);
  }

  @Patch('makes/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(RoleEnum.ADMIN)
  updateMake(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateMakeDto) {
    return this.vehicleService.updateMake(id, dto);
  }

  @Delete('makes/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(RoleEnum.ADMIN)
  removeMake(@Param('id', ParseUUIDPipe) id: string) {
    return this.vehicleService.removeMake(id);
  }

  @Get('models')
  findAllModels(@Query() query: GetModelsQueryDto) {
    return this.vehicleService.findAllModels(query);
  }

  @Post('models')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(RoleEnum.ADMIN)
  createModel(@Body() createModelDto: CreateModelDto) {
    return this.vehicleService.createModel(createModelDto);
  }

  @Patch('models/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(RoleEnum.ADMIN)
  updateModel(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateModelDto) {
    return this.vehicleService.updateModel(id, dto);
  }

  @Delete('models/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(RoleEnum.ADMIN)
  removeModel(@Param('id', ParseUUIDPipe) id: string) {
    return this.vehicleService.removeModel(id);
  }
}
