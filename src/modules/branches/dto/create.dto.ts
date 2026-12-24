import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPhoneNumber, IsString, MinLength } from 'class-validator';

export class CreateBranchDto {
  @ApiProperty()
  @IsString()
  @MinLength(3)
  name!: string;

  @ApiProperty()
  @IsPhoneNumber('UZ')
  phone!: string;

  @ApiProperty()
  @IsString()
  addres!: string;

  @ApiProperty()
  @IsInt()
  center_id!: number;
}