import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateCorseDto } from "./dto/create.dto"
import { UpdateCourseDto } from "./dto/update.dto"
import { Roles, Status } from '../../generated/prisma/enums';

type JwtUser = { id: number; role: Roles; center_id?: number }

@Injectable()
export class CoursesService {

    constructor(private prisma : PrismaService){}

    
    private async checkBranch(branchId : number, user : JwtUser){
        let branch = await this.prisma.branch.findUnique({
            where:{ id : branchId }
        })

        if(!branch){
            throw new NotFoundException("Branch not found with this branchId")
        }

        if(user.role === Roles.creator){
            if(branch.center_id !== user.center_id){
                throw new ForbiddenException("You haven't permission this branch")
            }
        } else {
            let admin = await this.prisma.user.findUnique({
                where:{ id : user.id },
                select:{ branch_id : true }
            })

            if(admin?.branch_id !== branch.id){
                throw new ForbiddenException("You haven't permission this branch")
            }
        }

        return branch
    }

    
    private async findCourse(id : number, user : JwtUser){
        let course = await this.prisma.course.findFirst({
            where:{
                id,
                status : Status.active
            }
        })

        if(!course){
            throw new NotFoundException("Course not found")
        }

        await this.checkBranch(course.branch_id, user)

        return course
    }

    async getAllCourses(user : JwtUser){
        let courses

        if(user.role === Roles.creator){
            if(!user.center_id){
                throw new ForbiddenException("You haven't permission this center")
            }

            
            courses = await this.prisma.course.findMany({
                where:{
                    status : Status.active,
                    branch : { center_id : user.center_id }
                }
            })
        } else {
            let admin = await this.prisma.user.findUnique({
                where:{ id : user.id },
                select:{ branch_id : true }
            })

            if(!admin){
                throw new ForbiddenException("You haven't permission this branch")
            }

            
            courses = await this.prisma.course.findMany({
                where:{
                    status : Status.active,
                    branch_id : admin.branch_id
                }
            })
        }

        return {
            success : true,
            data : courses
        }
    }

    async getCourses(branchId : number, user : JwtUser){
        await this.checkBranch(branchId, user)

        let courses = await this.prisma.course.findMany({
            where:{
                branch_id: branchId,
                status:Status.active
            }
        })

        return {
            success : true,
            data : courses
        }
    }

    async getOneCourse(id : number, user : JwtUser){
        let course = await this.findCourse(id, user)

        return {
            success : true,
            data : course
        }
    }

    async createCourse(payload : CreateCorseDto, user : JwtUser){
    await this.checkBranch(payload.branch_id, user)

    let existCourse = await this.prisma.course.findFirst({
        where:{
            name : payload.name,
            branch_id : payload.branch_id
        }
    })

    if(existCourse){
        throw new ConflictException("Course already exists in this branch")
    }

    await this.prisma.course.create({
        data : {
            name : payload.name,
            branch_id : payload.branch_id,
            duration_hours : payload.duration_hours,
            duration_month : payload.duration_month,
            price : payload.price,
            description : payload.description
        }
    })

    return {
        success : true,
        message : "Course created successfully"
    }
}

    async updateCourse(id : number, payload : UpdateCourseDto, user : JwtUser){
        let course = await this.findCourse(id, user)

        if(payload.name){
            let existCourse = await this.prisma.course.findFirst({
                where:{
                    name : payload.name,
                    branch_id : course.branch_id,
                    id : { not : id }
                }
            })

            if(existCourse){
                throw new ConflictException("Course already exists in this branch")
            }
        }

        await this.prisma.course.update({
            where:{ id },
            data:{
                name : payload.name,
                duration_hours : payload.duration_hours,
                duration_month : payload.duration_month,
                price : payload.price,
                description : payload.description
            }
        })

        return {
            success : true,
            message : "Course updated!"
        }
    }

    async deleteCourse(id : number, user : JwtUser){
        await this.findCourse(id, user)

        await this.prisma.course.update({
            where:{ id },
            data:{ status : Status.inactive }
        })

        return {
            success : true,
            message : "Course deleted!"
        }
    }
}