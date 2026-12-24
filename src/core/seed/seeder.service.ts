import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { PrismaService } from "../database/prisma.service";
import argon from "argon2"


@Injectable()
export class SeederService implements OnModuleInit{
    constructor(private prisma : PrismaService) { }
    async onModuleInit() {
        let center
        let branch 
        let existCenter = await this.prisma.center.findFirst({
            where : {
                name : "Demo"
            },
            select: {
                id: true
            }
        })


        if(!existCenter) {
             center = await this.prisma.center.create({
                data : {
                    name: "Demo"
                },select: {
                    id: true
                }
            })
        } else {
            center = existCenter
        }


        let existBranch = await this.prisma.branch.findFirst({
            where: {
                phone: "+99800000000"
            },
            select: {
                id: true
            }
        })

        if(!existBranch) {
             branch = await this.prisma.branch.create({
                data: {
                    name : "Demo Brench",
                    phone : "+99800000000",
                    addres : "demo street",
                    center_id: center.id,
                }, select: {
                    id: true
                }
            })
        } else {
            branch = existBranch
        }

        let existUser = await this.prisma.user.findFirst({
            where: {
                phone : "+998975661099"
            }
        })
        if(existUser) {
            Logger.log("Superadmin already exist")
        } else {
            await this.prisma.user.create({
                data:{
                    fullname: "Abduxoshim",
                    phone : "+998975661099",
                    email : "abdukhoshim99@gmail.com",
                    branch_id: branch.id,
                    birth_date: new Date("2003-10-23"),
                    role:"superadmin",
                    gender:"male",
                    password: await argon.hash("Benazir99!")
                }
            })

            Logger.log("✅ Superadmin created!")
        }
    }
}
