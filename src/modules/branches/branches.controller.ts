import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { BranchesService } from './branches.service';
import { CreateBranchDto } from './dto/create.dto';
import { UpdateBranchDto } from './dto/update.dto';
import { RoleGuard } from '../../common/guards/role-guard';
import { AuthGuard } from '../../common/guards/auth-guard';
import { Roles } from '../../generated/prisma/enums';
import { RolesGuard } from '../../common/decorators/role';

type AuthRequest = Request & { user: { id: number; role: Roles; center_id?: number } };

@ApiBearerAuth()
@Controller('branches')
export class BranchesController {
    constructor(private readonly branchService : BranchesService) {}

    @ApiOperation({
        summary:`${Roles.creator}, ${Roles.admin}`
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.creator,Roles.admin)
    @Get("my")
    getMyBranches(@Req() req : AuthRequest){
        return this.branchService.getMyBranches(req.user)
    }

    @ApiOperation({
        summary:`${Roles.creator}, ${Roles.admin}`
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.creator,Roles.admin)
    @Get(":id")
    getOneBranch(@Param("id", ParseIntPipe) id : number, @Req() req : AuthRequest){
        return this.branchService.getOneBranch(id, req.user)
    }

    @ApiOperation({
        summary:`${Roles.creator}, ${Roles.admin}`
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.creator,Roles.admin)
    @Post()
    createBranch(@Body() payload : CreateBranchDto, @Req() req : AuthRequest){
        return this.branchService.createBranch(payload, req.user)
    }

    @ApiOperation({
        summary:`${Roles.creator}, ${Roles.admin}`
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.creator,Roles.admin)
    @Patch(":id")
    updateBranch(
        @Param("id", ParseIntPipe) id : number,
        @Body() payload : UpdateBranchDto,
        @Req() req : AuthRequest
    ){
        return this.branchService.updateBranch(id, payload, req.user)
    }

    @ApiOperation({
        summary:`${Roles.creator}, ${Roles.admin}`
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.creator,Roles.admin)
    @Delete(":id")
    deleteBranch(@Param("id", ParseIntPipe) id : number, @Req() req : AuthRequest){
        return this.branchService.deleteBranch(id, req.user)
    }
}