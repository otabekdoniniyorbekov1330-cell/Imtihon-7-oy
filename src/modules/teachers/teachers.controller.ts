import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { TeachersService } from './teachers.service';
import { CreateTeacherDto } from './dto/create.teacher.dto';
import { UpdateTeacherDto } from './dto/update.teacher.dto';
import { AuthGuard } from '../../common/guards/auth-guard';
import { RolesGuard } from '../../common/decorators/role';
import { RoleGuard } from '../../common/guards/role-guard';
import { Roles } from '../../generated/prisma/enums';

@ApiBearerAuth()
@Controller('teachers')
export class TeachersController {
    constructor(private readonly teacherService: TeachersService) {}

    @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get('all')
    getAllTeacher(@Req() req: any) {
        return this.teacherService.getAllTeacher(req.user);
    }

    @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get(':id')
    getOneTeacher(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
        return this.teacherService.getOneTeacher(id, req.user);
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Post()
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads/teachers',
            filename: (req, file, cb) => {
                cb(null, Date.now() + extname(file.originalname));
            }
        })
    }))
    createTeacher(
        @Body() payload: CreateTeacherDto,
        @Req() req: any,
        @UploadedFile() file: Express.Multer.File
    ) {
        return this.teacherService.createTeacher(payload, req.user, file?.filename);
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Patch(':id')
    updateTeacher(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: UpdateTeacherDto,
        @Req() req: any
    ) {
        return this.teacherService.updateTeacher(id, payload, req.user);
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Delete(':id')
    deleteTeacher(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
        return this.teacherService.deleteTeacher(id, req.user);
    }
}
