import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateGroupDto } from './dto/create.group.dto';
import { Roles, Status } from '../../generated/prisma/enums';

type JwtUser = { id: number; role: Roles; center_id?: number }

@Injectable()
export class GroupsService {
    constructor(private prisma: PrismaService) {}

    
    private async getBranchId(user: JwtUser) {
        let admin = await this.prisma.user.findUnique({
            where: { id: user.id },
            select: { branch_id: true }
        })

        if (!admin?.branch_id) {
            throw new ForbiddenException("Branch not found for this user")
        }

        return admin.branch_id
    }

    private toMinutes(time: string) {
        let [hours, minutes] = time.split(":").map(Number)
        return hours * 60 + minutes
    }

    
    private isOverlap(startA: number, endA: number, startB: number, endB: number) {
        return startA < endB && endA > startB
    }


    

    async getGroups(user: JwtUser) {
    let branchId = await this.getBranchId(user)

    let groups = await this.prisma.group.findMany({
        where: {
            branch_id: branchId,
            status: Status.active
        },
        select: {
            id: true,
            name: true,
            branch_id: true,
            week_days: true,
            start_time: true,
            end_time: true,
            start_date: true,
            status: true,
            course: {
                select: {
                    id: true,
                    name: true
                }
            },
            room: {
                select: {
                    id: true,
                    name: true
                }
            },
            _count: {
                select: {
                    groupTeachers: true,
                    groupStudents: true
                }
            }
        },
        orderBy: { id: "asc" }
    })

    return {
        success: true,
        data: groups
    }
    }



    async getGroupById(id: number, user: JwtUser) {
    let branchId = await this.getBranchId(user)

    let group = await this.prisma.group.findFirst({
        where: {
            id,
            branch_id: branchId
        },
        include: {
            course: true,
            room: true,
            _count: {
                select: {
                    groupTeachers: true,
                    groupStudents: true
                }
            }
        }
    })

    if (!group) {
        throw new NotFoundException("Group not found")
    }

    return {
        success: true,
        data: group
    }
     }


    
      async getAllGroups(user: JwtUser) {
    let branchId = await this.getBranchId(user)

    let groups = await this.prisma.group.findMany({
        where: {
            branch_id: branchId
        },
        select: {
            id: true,
            name: true,
            branch_id: true,
            week_days: true,
            start_time: true,
            end_time: true,
            start_date: true,
            status: true,
            created_at: true,
            update_at: true,

            course: {
                select: {
                    id: true,
                    name: true
                }
            },

            room: {
                select: {
                    id: true,
                    name: true
                }
            },

            _count: {
                select: {
                    groupTeachers: true,
                    groupStudents: true
                }
            }
        },
        orderBy: { id: "asc" }
    })

    return {
        success: true,
        data: groups
    }
     }




      
    async createGroup(payload: CreateGroupDto, user: JwtUser) {
        let branchId = await this.getBranchId(user)

        let existGroup = await this.prisma.group.findFirst({
            where: { name: payload.name, branch_id: branchId }
        })

        if (existGroup) {
            throw new ConflictException("Group already exist")
        }

        let course = await this.prisma.course.findFirst({
            where: { id: payload.course_id, branch_id: branchId, status: Status.active }
        })

        if (!course) {
            throw new NotFoundException("Course not found in this branch")
        }

        let room = await this.prisma.room.findFirst({
            where: { id: payload.room_id, branch_id: branchId, status: Status.active }
        })

        if (!room) {
            throw new NotFoundException("Room not found in this branch")
        }

        let start = this.toMinutes(payload.start_time)
        let end = this.toMinutes(payload.end_time)

        if (end <= start) {
            throw new BadRequestException("end_time must be later than start_time")
        }

        
        let teacherIds = [...new Set(payload.teacherIds ?? [])]
        let studentIds = [...new Set(payload.studentIds ?? [])]

        if (teacherIds.length) {
            let count = await this.prisma.user.count({
                where: { id: { in: teacherIds }, role: Roles.teacher, branch_id: branchId }
            })

            if (count !== teacherIds.length) {
                throw new BadRequestException("Some teachers were not found in this branch")
            }
        }

        if (studentIds.length) {
            let count = await this.prisma.user.count({
                where: { id: { in: studentIds }, role: Roles.student, branch_id: branchId }
            })

            if (count !== studentIds.length) {
                throw new BadRequestException("Some students were not found in this branch")
            }
        }

        
        let roomGroups = await this.prisma.group.findMany({
            where: {
                room_id: payload.room_id,
                status: Status.active,
                week_days: { hasSome: payload.week_days }
            }
        })

        for (let group of roomGroups) {
            if (this.isOverlap(start, end, this.toMinutes(group.start_time), this.toMinutes(group.end_time))) {
                throw new ConflictException(
                    `Room is busy: group "${group.name}" ${group.start_time}-${group.end_time}`
                )
            }
        }

        
        if (teacherIds.length) {
            let teacherGroups = await this.prisma.group.findMany({
                where: {
                    status: Status.active,
                    week_days: { hasSome: payload.week_days },
                    groupTeachers: { some: { teacher_id: { in: teacherIds } } }
                }
            })

            for (let group of teacherGroups) {
                if (this.isOverlap(start, end, this.toMinutes(group.start_time), this.toMinutes(group.end_time))) {
                    throw new ConflictException(
                        `Teacher is busy: group "${group.name}" ${group.start_time}-${group.end_time}`
                    )
                }
            }
        }

        await this.prisma.group.create({
            data: {
                name: payload.name,
                course_id: payload.course_id,
                room_id: payload.room_id,
                branch_id: branchId,
                week_days: payload.week_days,
                start_time: payload.start_time,
                end_time: payload.end_time,
                start_date: new Date(payload.start_date),
                groupTeachers: {
                    create: teacherIds.map(teacherId => ({
                        teacher_id: teacherId,
                        branch_id: branchId
                    }))
                },
                groupStudents: {
                    create: studentIds.map(studentId => ({
                        student_id: studentId,
                        branch_id: branchId
                    }))
                }
            }
        })

        return {
            success: true,
            message: "Group created!"
        }
    }


    async deleteGroup(id: number, user: JwtUser) {
    let branchId = await this.getBranchId(user)

    let group = await this.prisma.group.findFirst({
        where: {
            id,
            branch_id: branchId
        }
    })

    if (!group) {
        throw new NotFoundException("Group not found")
    }

    if (group.status === Status.inactive) {
        throw new BadRequestException("Group already inactive")
    }

    await this.prisma.group.update({
        where: { id },
        data: {
            status: Status.inactive
        }
    })

    return {
        success: true,
        message: "Group deleted successfully"
    }
    }

}