import { OmitType, PartialType } from "@nestjs/swagger"
import { CreateCorseDto } from "./create.dto"


export class UpdateCourseDto extends PartialType(
    OmitType(CreateCorseDto, ["branch_id"] as const)
) {}