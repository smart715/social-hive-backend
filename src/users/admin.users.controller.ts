import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, Req, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiHeader, ApiOkResponse, ApiOperation } from "@nestjs/swagger";
import { LoginUserDto } from "./dto/login-user.dto";
import { UsersService } from "./users.service";
import { AdminUsersService } from "./admin.users.service";
import { AdminGuard } from "src/auth/guards/admin.guard";
import { AuthGuard } from "@nestjs/passport";
import { GetListDto } from "./admindto/get-list.dto";
import { ChangeStatusDto } from "./admindto/change-status.dto";
import { ChangeRoleDto } from "./admindto/change-role.dto";

@Controller('admin/users')
export class AdminUsersController {
	constructor(
		private readonly adminUsersService: AdminUsersService,
	) {}


	@Post('login')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({summary: 'Login User'})
	@ApiOkResponse({})
	async adminLogin(@Req() req, @Body() loginUserDto: LoginUserDto) {
		return await this.adminUsersService.adminLogin(req, loginUserDto);
	}

	@Get("get-users")
  @UseGuards(AuthGuard('jwt'), AdminGuard)
  @ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
  async getUsers(@Query() query: GetListDto) {
    return await this.adminUsersService.getUsers(query);
  }

	@Post("change-status")
  @UseGuards(AuthGuard('jwt'), AdminGuard)
  @ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
  async changeStatus(@Body() body: ChangeStatusDto) {
    return await this.adminUsersService.changeStatus(body);
  }

	@Post("change-role")
  @UseGuards(AuthGuard('jwt'), AdminGuard)
  @ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
  async changeRole(@Body() body: ChangeRoleDto) {
    return await this.adminUsersService.changeRole(body);
  }
}