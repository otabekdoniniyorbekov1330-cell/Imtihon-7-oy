import { IsArray, IsDateString, IsEnum, IsNumber, IsOptional, IsString, Matches } from "class-validator"
import { WeekDays } from "../../../generated/prisma/enums"
import { ApiProperty } from "@nestjs/swagger"

export class CreateGroupDto {
    
    @ApiProperty()
    @IsString()
    name! : string

    @ApiProperty()
    @IsNumber()
    course_id! : number
    
    @ApiProperty()
    @IsNumber()
    room_id!   : number

    @ApiProperty({
        enum: WeekDays,
        isArray:true,
        example: ['monday','tuesday','wednesday']
    })
    @IsArray()
    @IsEnum(WeekDays, {each: true})
    week_days! : WeekDays[]

    @ApiProperty({ example: "18:00" })
    @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: "start_time must be HH:MM" })
    start_time! : string

    @ApiProperty({ example: "20:00" })
    @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: "end_time must be HH:MM" })
    end_time! : string

    @ApiProperty({ example: "2026-12-28" })
    @IsDateString()
    start_date! : string

    @ApiProperty({
        example: [1,2,3],
        type: [Number],
        required: false,
    })
    @IsOptional()
    @IsArray()
    @IsNumber({}, { each: true})
    teacherIds? : number[];

    @ApiProperty({
        example: [1,2,3],
        type: [Number],
        required: false,
    })
    @IsOptional()
    @IsArray()
    @IsNumber({}, { each: true})
    studentIds? : number[];
}