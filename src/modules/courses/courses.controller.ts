import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { CoursesService } from './courses.service';
import { CreateCorseDto } from './dto/create.dto';
import { UpdateCourseDto } from './dto/update.dto';
import { AuthGuard } from '../../common/guards/auth-guard';
import { RoleGuard } from '../../common/guards/role-guard';
import { RolesGuard } from '../../common/decorators/role';
import { Roles } from '../../generated/prisma/enums';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

type AuthRequest = Request & { user: { id: number; role: Roles; center_id?: number } };

@ApiBearerAuth()
@Controller('courses')
export class CoursesController {
  constructor(private readonly courseService: CoursesService) {}

  @ApiOperation({
    summary: `${Roles.admin}, ${Roles.creator}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Get("all")
  getAllCourses(@Req() req : AuthRequest){
    return this.courseService.getAllCourses(req.user)
  }

  @ApiOperation({
    summary: `${Roles.admin}, ${Roles.creator}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Get("branch/:branchId")
  getCourses(@Param("branchId", ParseIntPipe) id : number, @Req() req : AuthRequest){
    return this.courseService.getCourses(id, req.user)
  }

  @ApiOperation({
    summary: `${Roles.admin}, ${Roles.creator}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Get(":id")
  getOneCourse(@Param("id", ParseIntPipe) id : number, @Req() req : AuthRequest){
    return this.courseService.getOneCourse(id, req.user)
  }

  @ApiOperation({
    summary: `${Roles.admin}, ${Roles.creator}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Post()
  createCourse(@Body() payload: CreateCorseDto, @Req() req: AuthRequest) {
    return this.courseService.createCourse(payload, req.user);
  }

  @ApiOperation({
    summary: `${Roles.admin}, ${Roles.creator}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Patch(":id")
  updateCourse(
    @Param("id", ParseIntPipe) id : number,
    @Body() payload : UpdateCourseDto,
    @Req() req : AuthRequest
  ){
    return this.courseService.updateCourse(id, payload, req.user)
  }

  @ApiOperation({
    summary: `${Roles.admin}, ${Roles.creator}`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Delete(":id")
  deleteCourse(@Param("id", ParseIntPipe) id : number, @Req() req : AuthRequest){
    return this.courseService.deleteCourse(id, req.user)
  }
}