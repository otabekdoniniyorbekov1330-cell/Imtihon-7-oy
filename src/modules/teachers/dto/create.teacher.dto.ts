import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { Gender, Roles } from "../../../generated/prisma/enums"
import { IsDateString, IsEmail, IsEnum, IsMobilePhone,  IsNumber,  IsString } from "class-validator"

export class CreateTeacherDto {
    @ApiProperty({example:"Ali"})
    @IsString()
    fullname!: string

    @ApiProperty({example:"+998977048213"})
    @IsMobilePhone("uz-UZ")
    phone!: string

    @ApiProperty({example:"otabekdoniniyorbekov1330@gmail.com"})
    @IsEmail()
    email!: string

    @ApiProperty({ enum: Roles })
    @IsEnum(Roles)
    role!: Roles

    @ApiProperty({example:"2000-10-10"})
    @IsDateString()
    birth_date!: string

    @ApiProperty()
    @IsEnum(Gender)
    gender!: Gender

    @ApiProperty({example:"1234567"})
    @IsString()
    password!: string

    @ApiProperty({ example: 1 })
    @Type(() => Number)
    @IsNumber()
    branch_id!: number


}
