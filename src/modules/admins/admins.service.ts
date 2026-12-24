import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Roles, Status } from '../../generated/prisma/enums';
import { CreateAdminDto } from './dto/create.admin.dto';
import { UpdateAdminDto } from './dto/update.admin.dto';
import { PrismaService } from '../../core/database/prisma.service';
import argon from "argon2"

type JwtUser = { id: number; role: Roles; center_id?: number }

@Injectable()
export class AdminsService {
    constructor(private prisma: PrismaService) {}

    private async checkBranch(branchId: number, user: JwtUser) {
        let branch = await this.prisma.branch.findUnique({
            where: { id: branchId }
        })

        if (!branch) {
            throw new NotFoundException("Branch not found with this branchId")
        }

        if (branch.center_id !== user.center_id) {
            throw new ForbiddenException("You haven't permission this branch")
        }

        return branch
    }

    async getAllAdmins() {
        let admins = await this.prisma.user.findMany({
            where: {
                role: Roles.admin
            }
        })

        return {
            success: true,
            data: admins
        }
    }

    async createAdmin(payload: CreateAdminDto, user: JwtUser, filename?: string) {
        await this.checkBranch(payload.branch_id, user)

        let existAdmin = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { phone: payload.phone },
                    { email: payload.email }
                ]
            }
        })

        if (existAdmin) {
            throw new ConflictException("Admin already exists")
        }

        await this.prisma.user.create({
            data: {
                fullname: payload.fullname,
                phone: payload.phone,
                email: payload.email,
                role: Roles.admin,
                birth_date: new Date(payload.birth_date),
                gender: payload.gender,
                password: await argon.hash(payload.password),
                photo: filename ?? null,
                branch_id: payload.branch_id
            }
        })

        return {
            success: true,
            message: "Admin created!"
        }
    }

    async getOneAdmin(id: number, user: JwtUser) {
        let admin = await this.prisma.user.findFirst({
            where: {
                id,
                role: Roles.admin,
                branch: {
                    center_id: user.center_id
                }
            },
            select: {
                id: true,
                fullname: true,
                phone: true,
                email: true,
                role: true,
                birth_date: true,
                gender: true,
                photo: true,
                branch_id: true,
                status: true
            }
        })

        if (!admin) {
            throw new NotFoundException("Admin not found")
        }

        return {
            success: true,
            data: admin
        }
    }

    async updateAdmin(id: number, payload: UpdateAdminDto, user: JwtUser) {
        let admin = await this.prisma.user.findFirst({
            where: {
                id,
                role: Roles.admin,
                branch: {
                    center_id: user.center_id
                },
                status: Status.active
            }
        })

        if (!admin) {
            throw new NotFoundException("Admin not found")
        }

        if (payload.branch_id) {
            await this.checkBranch(payload.branch_id, user)
        }

        let existAdmin = await this.prisma.user.findFirst({
            where: {
                id: { not: id },
                OR: [
                    ...(payload.phone ? [{ phone: payload.phone }] : []),
                    ...(payload.email ? [{ email: payload.email }] : [])
                ]
            }
        })

        if (existAdmin) {
            throw new ConflictException("Admin already exists")
        }

        let data: any = { ...payload }

        if (payload.password) {
            data.password = await argon.hash(payload.password)
        }

        if (payload.birth_date) {
            data.birth_date = new Date(payload.birth_date)
        }

        await this.prisma.user.update({
            where: { id },
            data
        })

        return {
            success: true,
            message: "Admin updated!"
        }
    }

    async deleteAdmin(id: number, user: JwtUser) {
        let admin = await this.prisma.user.findFirst({
            where: {
                id,
                role: Roles.admin,
                branch: {
                    center_id: user.center_id
                },
                status: Status.active
            }
        })

        if (!admin) {
            throw new NotFoundException("Admin not found")
        }

        await this.prisma.user.update({
            where: { id },
            data: {
                status: Status.inactive
            }
        })

        return {
            success: true,
            message: "Admin deactivated!"
        }
    }
}
