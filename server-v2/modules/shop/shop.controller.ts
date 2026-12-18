import { Body, Controller, Delete, Get, Header, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import {
  shopAdminPageSchema, shopAdminProductSchema, shopCategoriesSchema, shopCategorySchema, shopCategoryWriteSchema,
  shopDeleteSchema, shopListQuerySchema, shopProductUpdateSchema, shopProductWriteSchema, shopPublicPageSchema,
  shopPublicProductSchema, shopSettingsSchema, shopStorefrontSchema,
  type ShopCategoryWrite, type ShopListQuery, type ShopProductUpdate, type ShopProductWrite, type ShopSettings,
} from '@tinyhouse/contracts';
import { Public, Roles } from '../../common/auth/auth.decorators.js';
import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import type { AppIdentity } from '../../common/auth/auth.types.js';
import { ApiStandardErrors, ApiZodBody, ApiZodOk } from '../../common/openapi/zod-openapi.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { SHOP_EDITOR_ROLES, SHOP_MANAGER_ROLES, ShopService } from './shop.service.js';

const success = z.object({ success: z.boolean() });

@ApiTags('shop')
@ApiStandardErrors()
@Public()
@Controller('public/shop')
export class PublicShopController {
  constructor(private readonly shop: ShopService) {}
  @Get('settings') @Header('Cache-Control', 'no-store') @ApiZodOk(shopSettingsSchema)
  settings() { return this.shop.settings(); }
  @Get('categories') @Header('Cache-Control', 'no-store') @ApiZodOk(shopCategoriesSchema)
  categories() { return this.shop.categories(true); }
  @Get('storefront') @Header('Cache-Control', 'no-store') @ApiZodOk(shopStorefrontSchema)
  storefront() { return this.shop.storefront(); }
  @Get('products') @Header('Cache-Control', 'no-store') @ApiZodOk(shopPublicPageSchema)
  list(@Query(new ZodValidationPipe(shopListQuerySchema)) query: ShopListQuery) { return this.shop.list(query, true); }
  @Get('products/:slug') @Header('Cache-Control', 'no-store') @ApiZodOk(shopPublicProductSchema)
  detail(@Param('slug') slug: string) { return this.shop.detail(slug, true); }
}

@ApiTags('shop')
@ApiBearerAuth()
@ApiStandardErrors()
@Roles(...SHOP_EDITOR_ROLES)
@Controller('shop')
export class ShopController {
  constructor(private readonly shop: ShopService) {}
  @Get('settings') @ApiZodOk(shopSettingsSchema)
  settings() { return this.shop.settings(); }
  @Put('settings') @Roles(...SHOP_MANAGER_ROLES) @ApiZodBody(shopSettingsSchema) @ApiZodOk(shopSettingsSchema)
  saveSettings(@Body(new ZodValidationPipe(shopSettingsSchema)) input: ShopSettings, @CurrentUser() actor: AppIdentity) { return this.shop.saveSettings(input, actor); }
  @Get('categories') @ApiZodOk(shopCategoriesSchema)
  categories() { return this.shop.categories(); }
  @Post('categories') @Roles(...SHOP_MANAGER_ROLES) @ApiZodBody(shopCategoryWriteSchema) @ApiZodOk(shopCategorySchema)
  createCategory(@Body(new ZodValidationPipe(shopCategoryWriteSchema)) input: ShopCategoryWrite, @CurrentUser() actor: AppIdentity) { return this.shop.saveCategory(input, actor); }
  @Patch('categories/:id') @Roles(...SHOP_MANAGER_ROLES) @ApiZodBody(shopCategoryWriteSchema) @ApiZodOk(shopCategorySchema)
  updateCategory(@Param('id') id: string, @Body(new ZodValidationPipe(shopCategoryWriteSchema)) input: ShopCategoryWrite, @CurrentUser() actor: AppIdentity) { return this.shop.saveCategory(input, actor, id); }
  @Delete('categories/:id') @Roles(...SHOP_MANAGER_ROLES) @ApiZodOk(success)
  deleteCategory(@Param('id') id: string, @CurrentUser() actor: AppIdentity) { return this.shop.deleteCategory(id, actor); }
  @Get('products') @ApiZodOk(shopAdminPageSchema)
  list(@Query(new ZodValidationPipe(shopListQuerySchema)) query: ShopListQuery) { return this.shop.list(query); }
  @Get('products/:id') @ApiZodOk(shopAdminProductSchema)
  detail(@Param('id') id: string) { return this.shop.detail(id); }
  @Post('products') @ApiZodBody(shopProductWriteSchema) @ApiZodOk(shopAdminProductSchema)
  create(@Body(new ZodValidationPipe(shopProductWriteSchema)) input: ShopProductWrite, @CurrentUser() actor: AppIdentity) { return this.shop.saveProduct(input, actor); }
  @Patch('products/:id') @ApiZodBody(shopProductUpdateSchema) @ApiZodOk(shopAdminProductSchema)
  update(@Param('id') id: string, @Body(new ZodValidationPipe(shopProductUpdateSchema)) input: ShopProductUpdate, @CurrentUser() actor: AppIdentity) { return this.shop.saveProduct(input, actor, id); }
  @Delete('products/:id') @Roles(...SHOP_MANAGER_ROLES) @ApiZodBody(shopDeleteSchema) @ApiZodOk(success)
  remove(@Param('id') id: string, @Body(new ZodValidationPipe(shopDeleteSchema)) input: { expectedRevision: number }, @CurrentUser() actor: AppIdentity) {
    return this.shop.deleteProduct(id, input.expectedRevision, actor);
  }
}
