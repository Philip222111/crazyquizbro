import {
  createParamDecorator,
  Injectable,
  SetMetadata,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request, Response } from "express";
import type { AuthRole } from "@mindclash/shared";
import { ApiException } from "../common/errors.js";
import { AuthSecurity } from "./security.js";
import { Sessions, type Identity } from "./sessions.js";

const identityKey = Symbol("identity");
const rolesKey = Symbol("roles");
const guestKey = Symbol("allowGuest");
type AuthRequest = Request & { [identityKey]?: Identity };

export function assertExpectedAccount(request: Request, identity: Identity) {
  const expected = request.headers["x-mindclash-account"];
  if (expected !== undefined && expected !== identity.user.id)
    throw new ApiException("PROFILE_CHANGED", 409);
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly sessions: Sessions,
    private readonly security: AuthSecurity,
    private readonly reflector: Reflector,
  ) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const identity = await this.sessions.identify(
      this.security.cookie(request.headers.cookie),
    );
    if (!identity) throw new ApiException("UNAUTHENTICATED", 401);
    if (
      identity.user.guest &&
      !this.reflector.getAllAndOverride<boolean>(guestKey, [
        context.getHandler(),
        context.getClass(),
      ])
    )
      throw new ApiException("FORBIDDEN", 403);
    assertExpectedAccount(request, identity);
    request[identityKey] = identity;
    return true;
  }
}

export function requestIdentity(request: AuthRequest) {
  const identity = request[identityKey];
  if (!identity) throw new ApiException("UNAUTHENTICATED", 401);
  return identity;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    requestIdentity(context.switchToHttp().getRequest<AuthRequest>()),
);

export const Roles = (...roles: AuthRole[]) => SetMetadata(rolesKey, roles);
export const AllowGuest = () => SetMetadata(guestKey, true);

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride<AuthRole[]>(rolesKey, [
      context.getHandler(),
      context.getClass(),
    ]);
    const identity = context.switchToHttp().getRequest<AuthRequest>()[
      identityKey
    ];
    if (!identity) throw new ApiException("UNAUTHENTICATED", 401);
    if (!roles?.includes(identity.user.role) || (identity.user.role!=="PLAYER" && identity.verifiedRole!==identity.user.role))
      throw new ApiException("FORBIDDEN", 403);
    return true;
  }
}

@Injectable()
export class AuthOriginGuard implements CanActivate {
  constructor(private readonly security: AuthSecurity) {}
  canActivate(context: ExecutionContext) {
    const http = context.switchToHttp();
    http
      .getResponse<Response>()
      .set({ "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
    const request = http.getRequest<Request>();
    if (request.method !== "GET" && request.method !== "HEAD")
      this.security.protect(request);
    return true;
  }
}
