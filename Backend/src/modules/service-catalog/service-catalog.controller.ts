import { Body, Controller, Delete, Get, Param, ParseEnumPipe, ParseIntPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { OptionalJwtGuard } from '../../common/guard';
import { ServiceCatalogService } from './service-catalog.service';
import { CreateServiceDto, UpdateServiceDto } from './dto/service-catalog.dto';
import { VehicleTypeEnum } from '../../common/enums/vehicle-type.enum';
import { RolesGuard } from '@/src/common/guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RoleEnum } from '../../common/enums/role.enum';
import type { AuthUser } from '../auth/jwt.strategy';
import { isAdminUser } from '../../common/helpers/admin.helper';

@Controller('services')
export class ServiceCatalogController {
  constructor(
    private readonly serviceCatalogService: ServiceCatalogService) {}


  @Get()
  @UseGuards(OptionalJwtGuard)
  findAll(@Query('category_id', new ParseIntPipe({ optional: true }))
    categoryId?: number,

    @Query(
      'vehicle_type',
      new ParseEnumPipe(VehicleTypeEnum, { optional: true }),
    )
    vehicleType?: VehicleTypeEnum,

    @Query('search')
    search?: string,
    @Query('include_inactive')
    includeInactive?: string,
    @Query('include_count')
    includeCount?: string,
    @Query('limit', new ParseIntPipe({ optional: true }))
    limit?: number,
    @Query('offset', new ParseIntPipe({ optional: true }))
    offset?: number,
    @Req() req?: { user?: AuthUser | null },
  ) {
    return this.serviceCatalogService.findAll(
      categoryId,
      vehicleType,
      search,
      isAdminUser(req?.user) && includeInactive === 'true',
      includeCount === 'true',
      limit,
      offset,
    );
  }


  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.serviceCatalogService.findOne(id);
  }


  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(RoleEnum.ADMIN)
  create(@Body() createServiceDto: CreateServiceDto) {
    return this.serviceCatalogService.create(createServiceDto);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(RoleEnum.ADMIN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateServiceDto: UpdateServiceDto,
  ) {
    return this.serviceCatalogService.update(id, updateServiceDto);
  }


  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(RoleEnum.ADMIN)
  deactivate(@Param('id', ParseIntPipe) id: number) {
    return this.serviceCatalogService.deactivate(id);
  }
}
