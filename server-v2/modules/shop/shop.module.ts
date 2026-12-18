import { Module } from '@nestjs/common';
import { ShopService } from './shop.service.js';
import { PublicShopController, ShopController } from './shop.controller.js';

@Module({ controllers: [ShopController, PublicShopController], providers: [ShopService] })
export class ShopModule {}
