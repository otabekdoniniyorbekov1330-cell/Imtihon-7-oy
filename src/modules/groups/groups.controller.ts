import { Body, Controller, Post, Req, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { GroupsService } from "./groups.service";
import { Roles } from "../../generated/prisma/enums";
import { AuthGuard } from "../../common/guards/auth-guard";
import { RoleGuard } from "../../common/guards/role-guard";
import { RolesGuard } from "../../common/decorators/role";
import { CreateGroupDto } from "./dto/create.group.dto";

@ApiBearerAuth()
@Controller('groups')
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.admin)
export class GroupsController {
    constructor(private readonly groupService: GroupsService) {}

    @ApiOperation({
        summary: `${Roles.admin}`
    })
    @Post()
    createGroup(
        @Body() payload: CreateGroupDto,
        @Req() req: any
    ) {
        return this.groupService.createGroup(payload, req.user);
    }
}
