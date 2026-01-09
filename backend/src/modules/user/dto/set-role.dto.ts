import { IsBoolean, IsNumber, IsString, Min } from "class-validator";

export class SetRoleDto {
    @IsString()
    email: string;

    @IsNumber()
    @Min(0)
    roleBitmask: number;
}