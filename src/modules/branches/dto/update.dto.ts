import { OmitType, PartialType } from "@nestjs/swagger"
import { CreateBranchDto } from "./create.dto"


export class UpdateBranchDto extends PartialType(
    OmitType(CreateBranchDto, ["center_id"] as const)
) {}