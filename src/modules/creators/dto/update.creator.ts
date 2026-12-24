import { OmitType, PartialType } from "@nestjs/swagger"
import { CreateCreatorDto } from "./create.creator"


export class UpdateCreatorDto extends PartialType(
    OmitType(CreateCreatorDto, ["email", "otp"] as const)
) {}