import { SetMetadata } from "@nestjs/common";
import { Roles } from "../../generated/prisma/enums"

export const RolesGuard = (...role : Roles[]) => SetMetadata("roles", role)
