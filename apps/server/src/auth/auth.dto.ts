import { z } from "zod";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  supportedLocales,
  type Locale,
  normalizeUsername,
  passwordLimits,
  validUsername,
  validNewPassword,
} from "@mindclash/shared";
import { secretPattern } from "./security.js";

const email = z.string().max(254).trim().toLowerCase().pipe(z.email());
const username = z
  .string()
  .max(96)
  .refine(validUsername)
  .transform(normalizeUsername);
const suppliedPassword = z.string().min(1).max(passwordLimits.max);
const newPassword = suppliedPassword
  .min(passwordLimits.min)
  .refine(validNewPassword);
const token = z.string().regex(secretPattern);

export class RegisterDto {
  @ApiPropertyOptional({ enum: [...supportedLocales] })
  declare language?: Locale;
  @ApiProperty({ format: "email" })
  declare email: string;
  @ApiProperty({ minLength: 3, maxLength: 24 })
  declare username: string;
  @ApiProperty({
    format: "password",
    writeOnly: true,
    minLength: passwordLimits.min,
    maxLength: passwordLimits.max,
  })
  declare password: string;
  @ApiProperty({ format: "password", writeOnly: true })
  declare confirmPassword: string;
  static schema = z
    .strictObject({
      email,
      username,
      password: newPassword,
      confirmPassword: suppliedPassword,
      language: z.enum(supportedLocales).optional(),
    })
    .refine((value) => value.password === value.confirmPassword);
}
export class IdentityChangeDto {
  declare password: string;
  declare username?: string;
  declare email?: string;
  declare resend?: boolean;
  static schema = z.union([
    z.strictObject({ username, password: suppliedPassword }),
    z.strictObject({ email, password: suppliedPassword }),
    z.strictObject({ resend: z.boolean(), password: suppliedPassword }),
  ]);
}
export class LoginDto {
  @ApiProperty({ description: "Benutzername oder E-Mail-Adresse" })
  declare identity: string;
  @ApiProperty({ format: "password", writeOnly: true })
  declare password: string;
  @ApiPropertyOptional({ default: false })
  declare remember: boolean;
  static schema = z.strictObject({
    identity: z
      .string()
      .trim()
      .min(1)
      .max(254)
      .transform((input) =>
        input.includes("@") ? input.toLowerCase() : normalizeUsername(input),
      ),
    password: suppliedPassword,
    remember: z.boolean().default(false),
  });
}
export class EmailDto {
  @ApiProperty({ format: "email" })
  declare email: string;
  static schema = z.strictObject({ email });
}
export class VerifyEmailDto {
  static schema = z.union([
    z.strictObject({ email, code: z.string().regex(/^\d{6}$/) }),
    z.strictObject({ token }),
  ]);
  declare email: string;
  declare code: string;
  declare token?: string;
}
export class CorrectEmailDto {
  static schema = z
    .strictObject({ email, newEmail: email, password: suppliedPassword })
    .refine((v) => v.email !== v.newEmail);
  declare email: string;
  declare newEmail: string;
  declare password: string;
}
export class TokenDto {
  @ApiProperty({ writeOnly: true })
  declare token: string;
  static schema = z.strictObject({ token });
}
export class ResetDto {
  @ApiProperty({ writeOnly: true })
  declare token: string;
  @ApiProperty({ format: "password", writeOnly: true })
  declare password: string;
  @ApiProperty({ format: "password", writeOnly: true })
  declare confirmPassword: string;
  static schema = z
    .strictObject({
      token,
      password: newPassword,
      confirmPassword: suppliedPassword,
    })
    .refine((value) => value.password === value.confirmPassword);
}
export class ChangeDto {
  @ApiProperty({ format: "password", writeOnly: true })
  declare currentPassword: string;
  @ApiProperty({ format: "password", writeOnly: true })
  declare password: string;
  @ApiProperty({ format: "password", writeOnly: true })
  declare confirmPassword: string;
  static schema = z
    .strictObject({
      currentPassword: suppliedPassword,
      password: newPassword,
      confirmPassword: suppliedPassword,
    })
    .refine((value) => value.password === value.confirmPassword);
}
export class SessionDto {
  @ApiProperty({ format: "uuid" })
  declare sessionId: string;
  static schema = z.strictObject({ sessionId: z.uuid() });
}
export class EmptyDto {
  static schema = z.strictObject({});
}

export class CompleteLoginDto {
  declare challenge: string;
  declare code: string;
  static schema = z.strictObject({
    challenge: z.uuid(),
    code: z.string().regex(/^(?:[0-9]{6}|[0-9a-f]{32})$/i),
  });
}
