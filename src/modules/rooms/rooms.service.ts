
import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateRoomDto } from './dto/create.dto';
import { UpdateRoomDto } from './dto/update.dto';
import { Roles, Status } from '../../generated/prisma/enums';

type JwtUser = { id: number; role: Roles; center_id?: number }

@Injectable()
export class RoomsService {
    constructor(private prisma: PrismaService) {}

    private async checkBranch(branchId: number, user: JwtUser) {
        let branch = await this.prisma.branch.findUnique({
            where: { id: branchId }
        })

        if (!branch) {
            throw new NotFoundException("Branch not found")
        }

        if (user.role === Roles.creator) {
            if (branch.center_id !== user.center_id) {
                throw new ForbiddenException("You haven't permission this branch")
            }
        } else {
            let admin = await this.prisma.user.findUnique({
                where: { id: user.id },
                select: { branch_id: true }
            })

            if (admin?.branch_id !== branch.id) {
                throw new ForbiddenException("You haven't permission this branch")
            }
        }

        return branch
    }

    async createRoom(payload: CreateRoomDto, user: JwtUser) {
        await this.checkBranch(payload.branch_id, user)

        let existRoom = await this.prisma.room.findFirst({
            where: {
                name: payload.name,
                branch_id: payload.branch_id
            }
        })

        if (existRoom) {
            throw new ConflictException("Room already exists")
        }

        await this.prisma.room.create({
            data: { ...payload }
        })

        return {
            success: true,
            message: "Room created successfully"
        }
    }

    async getAllRooms(user: JwtUser) {
        let rooms;

        if (user.role === Roles.creator) {
            rooms = await this.prisma.room.findMany({
                where: {
                    branch: {
                        center_id: user.center_id
                    }
                }
            })
        } else {
            let admin = await this.prisma.user.findUnique({
                where: { id: user.id },
                select: { branch_id: true }
            })

            if (!admin?.branch_id) {
                throw new NotFoundException("Branch not found")
            }

            rooms = await this.prisma.room.findMany({
                where: {
                    branch_id: admin.branch_id
                }
            })
        }

        return {
            success: true,
            data: rooms
        }
    }

    async getRoomById(id: number, user: JwtUser) {
        let room = await this.prisma.room.findUnique({
            where: { id }
        })

        if (!room) {
            throw new NotFoundException("Room not found")
        }

        await this.checkBranch(room.branch_id, user)

        return {
            success: true,
            data: room
        }
    }

    async updateRoom(id: number, payload: UpdateRoomDto, user: JwtUser) {
        let room = await this.prisma.room.findUnique({
            where: { id }
        })

        if (!room) {
            throw new NotFoundException("Room not found")
        }

        await this.checkBranch(room.branch_id, user)

        if (payload.name) {
            let existRoom = await this.prisma.room.findFirst({
                where: {
                    name: payload.name,
                    branch_id: room.branch_id,
                    NOT: { id }
                }
            })

            if (existRoom) {
                throw new ConflictException("Room already exists")
            }
        }

        await this.prisma.room.update({
            where: { id },
            data: { ...payload }
        })

        return {
            success: true,
            message: "Room updated successfully"
        }
    }

    async deleteRoom(id : number, user : JwtUser){
    let room = await this.prisma.room.findFirst({
        where:{ id, status : Status.active }
    })

    if(!room){
        throw new NotFoundException("Room not found")
    }

    // xona foydalanuvchining filialiga tegishlimi
    await this.checkBranch(room.branch_id, user)

    await this.prisma.room.update({
        where:{ id },
        data:{ status : Status.inactive }
    })

    return {
        success : true,
        message : "Room deleted!"
    }
}
}
