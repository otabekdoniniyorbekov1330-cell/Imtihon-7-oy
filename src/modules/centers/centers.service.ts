import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateCenterDto } from './dto/create.center.dto';
import { UpdateCenterDto } from './dto/updet.center.dto';
import { Status } from '../../generated/prisma/enums'; // yangi

@Injectable()
export class CentersService {
    constructor(private prisma : PrismaService){}

    

     async getAllCenter(){
    let centers = await this.prisma.center.findMany({
        orderBy:{ id : "asc" }
    })

    return {
        success : true,
        data : centers
    }
}

     async getOneCenter(id : number){
        let center = await this.prisma.center.findFirst({ 
            where:{ id, status : Status.active }
        })

        if(!center){
            throw new NotFoundException("Center not found")
        }

        return {
            success : true,
            data : center
        }
    }


    async createCenter(payload : CreateCenterDto){
        let existcenter = await this.prisma.center.findFirst({
            where:{
                name:payload.name
            }
        })

        if(existcenter){
            throw new ConflictException("Center name already exist")
        }

        await this.prisma.center.create({
            data:payload
        })

        return {
            success : true,
            message : "Center created!"

        }
    }

    async updateCenter(id : number, payload : UpdateCenterDto){
        let center = await this.prisma.center.findFirst({ 
            where:{ id, status : Status.active }
        })

        if(!center){
            throw new NotFoundException("Center not found")
        }

        if(payload.name){
            let existcenter = await this.prisma.center.findFirst({
                where:{
                    name:payload.name,
                    id:{ not : id }
                }
            })

            if(existcenter){
                throw new ConflictException("Center name already exist")
            }
        }

        await this.prisma.center.update({
            where:{ id },
            data:{
                name:payload.name
            }
        })

        return {
            success : true,
            message : "Center updated!"
        }
    }

    async deleteCenter(id : number){
        let center = await this.prisma.center.findFirst({ 
            where:{ id, status : Status.active }
        })

        if(!center){
            throw new NotFoundException("Center not found")
        }

  
        await this.prisma.$transaction([
            this.prisma.center.update({
                where:{ id },
                data:{ status : Status.inactive }
            }),
            this.prisma.branch.updateMany({
                where:{ center_id : id },
                data:{ status : Status.inactive }
            }),
            this.prisma.creator.updateMany({
                where:{ center_id : id },
                data:{ status : Status.inactive }
            })
        ])

        return {
            success : true,
            message : "Center deleted!"
        }
    }
}