import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { Gender, Roles } from "../../../generated/prisma/enums"
import { IsDateString, IsEmail, IsEnum, IsIn, IsMobilePhone, IsNumber, IsString } from "class-validator"

export class CreateAdminDto {
    @ApiProperty({example:"Ali"})
    @IsString()
    fullname!: string

    @ApiProperty({example:"+998977048213"})
    @IsMobilePhone("uz-UZ")
    phone!: string

    @ApiProperty({example:"ali@gmail.com"})
    @IsEmail()
    email!: string

    @ApiProperty({ enum: [Roles.admin], default: Roles.admin })
    @IsIn([Roles.admin])
    role!: Roles

    @ApiProperty({example:"2000-10-10"})
    @IsDateString()
    birth_date!: string

    @ApiProperty({ enum: Gender })
    @IsEnum(Gender)
    gender!: Gender

    @ApiProperty({example:"1234567"})
    @IsString()
    password!: string

    @ApiProperty({example:1})
    @Type(() => Number)
    @IsNumber()
    branch_id!: number
}