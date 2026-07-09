import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Protects any route decorated with @UseGuards(JwtAuthGuard).
// Requires a valid, unexpired Bearer JWT in the Authorization header (FR-3, SRS 5.3).
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
