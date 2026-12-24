import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create.dto';
import { UpdateRoomDto } from './dto/update.dto';
import { AuthGuard } from '../../common/guards/auth-guard';
import { RolesGuard } from '../../common/decorators/role';
import { RoleGuard } from '../../common/guards/role-guard';
import { Roles } from '../../generated/prisma/enums';
import type { Request } from 'express';

type AuthRequest = Request & { user: { id: number; role: Roles; center_id?: number } };

@ApiBearerAuth()
@Controller('rooms')
export class RoomsController {
    constructor(private readonly roomsService: RoomsService) {}

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Post()
    createRoom(@Body() payload: CreateRoomDto, @Req() req: any) {
        return this.roomsService.createRoom(payload, req.user);
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Get('all')
    getAllRooms(@Req() req: any) {
        return this.roomsService.getAllRooms(req.user);
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Get(':id')
    getRoomById(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
        return this.roomsService.getRoomById(id, req.user);
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Patch(':id')
    updateRoom(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: UpdateRoomDto,
        @Req() req: any
    ) {
        return this.roomsService.updateRoom(id, payload, req.user);
    }

    @ApiOperation({
    summary:`${Roles.admin}, ${Roles.creator}`
})
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Delete(":id")
    deleteRoom(@Param("id", ParseIntPipe) id : number, @Req() req : AuthRequest){
    return this.roomsService.deleteRoom(id, req.user)
}
}