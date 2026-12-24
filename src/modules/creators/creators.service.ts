import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateCreatorDto } from './dto/create.creator';
import { RedisService } from '../../common/redis/redis.service';
import  argon  from "argon2"
import { UpdateCreatorDto } from './dto/update.creator';
import { Status } from '../../generated/prisma/enums';

const creatorSelect = {
    id:true,
    fullname:true,
    phone:true,
    email:true,
    center_id:true,
    status:true,
    created_at:true
}

@Injectable()
export class CreatorsService {
    constructor(
        private prisma : PrismaService,
        private redisService : RedisService
    ){}

       async getOneCreator(id : number){
        let creator = await this.prisma.creator.findUnique({
            where:{ id },
            select:creatorSelect
        })

        if(!creator){
            throw new NotFoundException("Creator not found")
        }

        return {
            success : true,
            data : creator
        }
    }

    async getAllCreators(){
        let creators = await this.prisma.creator.findMany({
            select:{
                id:true,
                fullname:true,
                phone:true,
                email:true,
                status:true,
                created_at:true
            },
            orderBy:{
                created_at:"desc"
            }
        })

        return {
            success : true,
            data : creators
        }
    }

    async updateCreator(id : number, payload : UpdateCreatorDto){
        let creator = await this.prisma.creator.findUnique({
            where:{ id }
        })

        if(!creator){
            throw new NotFoundException("Creator not found")
        }

        if(payload.phone){
            let existCreator = await this.prisma.creator.findFirst({
                where:{
                    phone:payload.phone,
                    id:{ not : id }
                }
            })

            if(existCreator){
                throw new ConflictException("Phone already exist")
            }
        }

        if(payload.center_id){
            let center = await this.prisma.center.findUnique({
                where:{ id : payload.center_id }
            })

            if(!center){
                throw new NotFoundException("Center not found")
            }
        }

        let hashPassword : string | undefined
        if(payload.password){
            hashPassword = await argon.hash(payload.password)
        }

        await this.prisma.creator.update({
            where:{ id },
            data:{
                fullname : payload.fullname,
                phone : payload.phone,
                center_id : payload.center_id,
                password : hashPassword
            }
        })

        return {
            success : true,
            message : "Creator updated!"
        }
    }

    async createCreator(payload: CreateCreatorDto) {

    let existOtp = await this.redisService.get(payload.email)

    if (existOtp !== payload.otp.toString()) {
        throw new BadRequestException("Otp code wrong")
    }

    const center = await this.prisma.center.findUnique({
        where: {
            id: payload.center_id
        }
    })

    if (!center) {
        throw new NotFoundException("Center not found")
    }

    const hashPassword = await argon.hash(payload.password)

    await this.prisma.creator.create({
        data: {
            fullname: payload.fullname,
            phone: payload.phone,
            email: payload.email,
            password: hashPassword,
            center_id: payload.center_id
        }
    })

    await this.redisService.del(payload.email)

    return {
        success: true,
        message: "User created"
    }
}

    async deleteCreator(id : number){
    let creator = await this.prisma.creator.findFirst({
        where:{ id, status : Status.active }
    })

    if(!creator){
        throw new NotFoundException("Creator not found")
    }

    await this.prisma.creator.update({
        where:{ id },
        data:{ status : Status.inactive }
    })

    return {
        success : true,
        message : "Creator deleted!"
    }
}
}

