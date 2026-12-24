import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { CentersService } from './centers.service';
import { CreateCenterDto } from './dto/create.center.dto';
import { UpdateCenterDto } from './dto/updet.center.dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '../../common/guards/auth-guard';
import { RolesGuard } from '../../common/decorators/role';
import { RoleGuard} from '../../common/guards/role-guard';
import { Roles } from '../../generated/prisma/enums';

@ApiBearerAuth()
@Controller('centers')
export class CentersController {
    constructor(private readonly centerService : CentersService){}

    @ApiOperation({
        summary:`${Roles.superadmin}`
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Get("all")
    getAllCenter(){
        return this.centerService.getAllCenter()
    }

    @ApiOperation({
        summary:`${Roles.superadmin}`
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Get(":id")
    getOneCenter(@Param("id", ParseIntPipe) id : number){
        return this.centerService.getOneCenter(id)
    }

    @ApiOperation({
        summary:`${Roles.superadmin}`
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Post()
    createCenter(@Body() payload : CreateCenterDto){
        return this.centerService.createCenter(payload)
    }

    @ApiOperation({
        summary:`${Roles.superadmin}`
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Patch(":id")
    updateCenter(@Param("id", ParseIntPipe) id : number, @Body() payload : UpdateCenterDto){
        return this.centerService.updateCenter(id, payload)
    }

    @ApiOperation({
        summary:`${Roles.superadmin}`
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Delete(":id")
    deleteCenter(@Param("id", ParseIntPipe) id : number){
        return this.centerService.deleteCenter(id)
    }
}