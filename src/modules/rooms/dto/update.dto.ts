import { ApiProperty } from "@nestjs/swagger"
import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator"
import { Status } from "../../../generated/prisma/enums"

export class UpdateRoomDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    capacity?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsEnum(Status)
    status?: Status;
}