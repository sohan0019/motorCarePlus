import { Body, Controller, HttpCode, HttpStatus, Post, Req, UseGuards, ValidationPipe } from "@nestjs/common";
import { RefreshJwtGuard } from "../../common/guard/refresh-jwt.guard";
import { AuthService } from "./auth.service";
import { AuthDto } from "./dto/auth.dto";


@Controller("auth")
export class AuthController {
    constructor(private authService: AuthService) {}

    @HttpCode(HttpStatus.OK)
    @Post("login")
    login(@Body(new ValidationPipe()) dto: AuthDto) {
        return this.authService.signIn(dto);
    }

    @HttpCode(HttpStatus.OK)
    @UseGuards(RefreshJwtGuard)
    @Post("refresh")
    refresh(@Req() req: { user: { user_id: string } }) {
        return this.authService.refresh(req.user.user_id);
    }
}
