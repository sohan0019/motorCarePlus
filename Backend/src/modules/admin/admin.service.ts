import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { RoleEnum } from '../../common/enums/role.enum';
import { BookingEntity } from '../booking/entities/booking.entity';
import { OrderEntity } from '../order/entities/order.entity';
import { ProductEntity } from '../product/entities/product.entity';
import { UserEntity } from '../user/entities/user.entity';
import { AdminDashboardDto } from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async getDashboard(): Promise<AdminDashboardDto> {
    const [users, admins, bookings, orders, products] = await Promise.all([
      this.dataSource.getRepository(UserEntity).count(),
      this.dataSource.getRepository(UserEntity).count({ where: { role: RoleEnum.ADMIN } }),
      this.dataSource.getRepository(BookingEntity).count(),
      this.dataSource.getRepository(OrderEntity).count(),
      this.dataSource.getRepository(ProductEntity).count(),
    ]);

    return { users, admins, bookings, orders, products };
  }
}
