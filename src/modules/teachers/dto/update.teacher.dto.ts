import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsEnum, IsOptional, IsString } from "class-validator"
import { Gender } from "../../../generated/prisma/enums"

export class UpdateTeacherDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    fullname?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    password?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    birth_date?: string;

    @ApiProperty({ required: false, enum: Gender })
    @IsOptional()
    @IsEnum(Gender)
    gender?: Gender;
}
