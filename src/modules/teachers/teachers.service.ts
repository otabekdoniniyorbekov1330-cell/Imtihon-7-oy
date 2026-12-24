
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateTeacherDto } from './dto/create.teacher.dto';
import { UpdateTeacherDto } from './dto/update.teacher.dto';
import { Roles, Status } from '../../generated/prisma/enums';
import argon from "argon2"

type JwtUser = { id: number; role: Roles; center_id?: number; branch_id?: number }

@Injectable()
export class TeachersService {
    constructor(private prisma: PrismaService) {}

    async checkBranch(user: JwtUser) {
        let admin = await this.prisma.user.findUnique({
            where: { id: user.id },
            select: { branch_id: true }
        })

        if (!admin?.branch_id) {
            throw new ForbiddenException("Branch not found")
        }

        return admin.branch_id
    }

    async getAllTeacher(user: JwtUser) {
    let teachers = await this.prisma.user.findMany({
        where: {
            role: Roles.teacher,
            ...(user.role === Roles.creator
                ? { branch: { center_id: user.center_id } }
                : { branch_id: user.branch_id })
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

    return {
        success: true,
        data: teachers
    }
}

    async getOneTeacher(id: number, user: JwtUser) {
        let branchId = await this.checkBranch(user)

        let teacher = await this.prisma.user.findFirst({
            where: {
                id,
                role: Roles.teacher,
                branch_id: branchId
            }
        })

        if (!teacher) {
            throw new NotFoundException("Teacher not found")
        }

        return {
            success: true,
            data: teacher
        }
    }

    async createTeacher(payload: CreateTeacherDto, user: JwtUser, filename?: string) {
        if (payload.role !== Roles.teacher) {
            throw new BadRequestException("You can only create teachers here")
        }

        let branchId = await this.checkBranch(user)

        if (branchId !== payload.branch_id) {
            throw new ForbiddenException("You can only add teachers to your own branch")
        }

        let existTeacher = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { phone: payload.phone },
                    { email: payload.email }
                ]
            }
        })

        if (existTeacher) {
            throw new ConflictException("Teacher already exists")
        }

        await this.prisma.user.create({
            data: {
                fullname: payload.fullname,
                phone: payload.phone,
                email: payload.email,
                role: Roles.teacher,
                birth_date: new Date(payload.birth_date),
                gender: payload.gender,
                password: await argon.hash(payload.password),
                photo: filename ?? null,
                branch_id: payload.branch_id
            }
        })

        return {
            success: true,
            message: "Teacher created!"
        }
    }

    async updateTeacher(id: number, payload: UpdateTeacherDto, user: JwtUser) {
        let branchId = await this.checkBranch(user)

        let teacher = await this.prisma.user.findFirst({
            where: {
                id,
                role: Roles.teacher,
                branch_id: branchId
            }
        })

        if (!teacher) {
            throw new NotFoundException("Teacher not found")
        }

        let existTeacher = await this.prisma.user.findFirst({
            where: {
                id: { not: id },
                OR: [
                    ...(payload.phone ? [{ phone: payload.phone }] : []),
                    ...(payload.email ? [{ email: payload.email }] : [])
                ]
            }
        })

        if (existTeacher) {
            throw new ConflictException("Teacher already exists")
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
            message: "Teacher updated!"
        }
    }

    async deleteTeacher(id: number, user: JwtUser) {
    let branchId = await this.checkBranch(user)

    let teacher = await this.prisma.user.findFirst({
        where: {
            id,
            role: Roles.teacher,
            branch_id: branchId,
            status: Status.active
        }
    })

    if (!teacher) {
        throw new NotFoundException("Teacher not found")
    }

    await this.prisma.user.update({
        where: { id },
        data: {
            status: Status.inactive
        }
    })

    return {
        success: true,
        message: "Teacher deactivated!"
    }
}
}
