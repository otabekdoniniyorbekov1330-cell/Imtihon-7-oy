
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AdminsService } from './admins.service';
import { CreateAdminDto, } from './dto/create.admin.dto';
import { UpdateAdminDto } from "./dto/update.admin.dto"
import { AuthGuard } from '../../common/guards/auth-guard';
import { RolesGuard } from '../../common/decorators/role';
import { RoleGuard } from '../../common/guards/role-guard';
import { Roles } from '../../generated/prisma/enums';

@ApiBearerAuth()
@Controller('admins')
export class AdminsController {
    constructor(private adminService: AdminsService) {}

    @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get('all')
    getAllAdmins() {
        return this.adminService.getAllAdmins();
    }

    @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get(':id')
    getOneAdmin(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: any
    ) {
        return this.adminService.getOneAdmin(id, req.user);
    }

    @ApiOperation({ summary: `${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator)
    @Post()
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads/admins',
            filename: (req, file, cb) => {
                cb(null, Date.now() + extname(file.originalname));
            }
        })
    }))
    createAdmin(
        @Body() payload: CreateAdminDto,
        @Req() req: any,
        @UploadedFile() file: Express.Multer.File
    ) {
        return this.adminService.createAdmin(payload, req.user, file?.filename);
    }

    @ApiOperation({ summary: `${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator)
    @Patch(':id')
    updateAdmin(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: UpdateAdminDto,
        @Req() req: any
    ) {
        return this.adminService.updateAdmin(id, payload, req.user);
    }

    @ApiOperation({ summary: `${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator)
    @Delete(':id')
    deleteAdmin(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: any
    ) {
        return this.adminService.deleteAdmin(id, req.user);
    }
}
