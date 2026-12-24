import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../core/database/prisma.service";
import { CreateBranchDto } from "./dto/create.dto";
import { UpdateBranchDto } from "./dto/update.dto";
import { Roles, Status } from "../../generated/prisma/enums";

type JwtUser = { id: number; role: Roles; center_id?: number }

@Injectable()
export class BranchesService {
    constructor(private prisma : PrismaService) {}

    
    private async getUserCenterId(user : JwtUser){
        if(user.role === Roles.creator){
            return user.center_id
        }

        let admin = await this.prisma.user.findUnique({
            where:{ id : user.id },
            select:{ branch:{ select:{ center_id:true } } }
        })

        return admin?.branch.center_id
    }

    
    private async findBranch(id : number, user : JwtUser){
        let centerId = await this.getUserCenterId(user)

        if(!centerId){
            throw new ForbiddenException("You haven't permission this center")
        }

        let branch = await this.prisma.branch.findFirst({
            where:{
                id,
                status : Status.active
            }
        })

        if(!branch){
            throw new NotFoundException("Branch not found")
        }

        if(branch.center_id !== centerId){
            throw new ForbiddenException("You haven't permission this branch")
        }

        return branch
    }

    async getMyBranches(user : JwtUser){
    let centerId = await this.getUserCenterId(user)

    if(!centerId){
        throw new ForbiddenException("You haven't permission this center")
    }

    let branches = await this.prisma.branch.findMany({
        where:{
            center_id: centerId
        },
        orderBy:{ id : "asc" }
    })

    return {
        success : true,
        data : branches
    }
    }

    async getOneBranch(id : number, user : JwtUser){
        let branch = await this.findBranch(id, user)

        return {
            success : true,
            data : branch
        }
    }

    async createBranch(payload: CreateBranchDto, user : JwtUser) {
        let centerId = await this.getUserCenterId(user)

        if(payload.center_id !== centerId){
            throw new ForbiddenException("You haven't permission this center")
        }

        let existBranch = await this.prisma.branch.findFirst({
            where: {
                OR:[
                    { phone:payload.phone },
                    { name:payload.name }
                ]
            }
        })

        if(existBranch){
            throw new ConflictException("Branch already exists ")
        }

        await this.prisma.branch.create({
            data:{
                name:payload.name,
                phone:payload.phone,
                addres:payload.addres,
                center_id:payload.center_id
            }
        })

        return {
            success : true,
            message : "Branch created!"
        }
    }

    async updateBranch(id : number, payload : UpdateBranchDto, user : JwtUser){
        await this.findBranch(id, user)

        let conditions : { phone?: string; name?: string }[] = []
        if(payload.phone) conditions.push({ phone : payload.phone })
        if(payload.name) conditions.push({ name : payload.name })

        if(conditions.length){
            let existBranch = await this.prisma.branch.findFirst({
                where:{
                    id : { not : id },
                    OR : conditions
                }
            })

            if(existBranch){
                throw new ConflictException("Branch already exists ")
            }
        }

        await this.prisma.branch.update({
            where:{ id },
            data:{
                name:payload.name,
                phone:payload.phone,
                addres:payload.addres
            }
        })

        return {
            success : true,
            message : "Branch updated!"
        }
    }

    async deleteBranch(id : number, user : JwtUser){
        await this.findBranch(id, user)

        
        await this.prisma.$transaction([
            this.prisma.branch.update({
                where:{ id },
                data:{ status : Status.inactive }
            }),
            this.prisma.course.updateMany({
                where:{ branch_id : id },
                data:{ status : Status.inactive }
            })
        ])

        return {
            success : true,
            message : "Branch deleted!"
        }
    }
}