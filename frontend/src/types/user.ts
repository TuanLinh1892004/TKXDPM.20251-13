import { ID } from "./common";
import Cookies from "js-cookie";

export type UserResponse = {
    _id: ID;
    email: string;
    blocked: boolean;
    roleBitmask: number;
    name: string;
}

export enum Role {
    administrator = 0,
    productManager = 1,
}

export const role = {
    administrator: (bitmask: number): boolean => (((bitmask >> Role.administrator) & 1) == 1),
    productManager: (bitmask: number): boolean => (((bitmask >> Role.productManager) & 1) == 1),
}

export type CreateUserRequest = {
    email: string;
    name: string;
}

export type UpdateUserRequest = {
    email: string;
    name: string;
}

export type ChangePasswordRequest = {
    email: string;
    oldPassword: string;
    newPassword: string;
}

export type SetBlockRequest = {
    email: string;
    block: boolean;
}

export type SetRoleRequest = {
    email: string;
    roleBitmask: number;
}

export type LoginRequest = {
    email: string;
    password: string;
}

export type LoginResponse = {
    accessToken: string;
}

export const USER_KEY = 'tkxdph.aims.group13.key';
export const ACCESS_TOKEN_KEY = 'tkxdph.aims.group13.accessToken'

export function getLoginData(): { email: string; password: string } {
    const raw = Cookies.get(USER_KEY);
    if (!raw || raw === 'undefined' || raw === 'null') return { email: "", password: "" };
    try {
        return JSON.parse(raw);
    } catch (e) {
        Cookies.remove(USER_KEY);
        return { email: "", password: "" };
    }
}

export function setLoginData(email: string, password: string) {
    Cookies.set(USER_KEY, JSON.stringify({ email: email, password: password }))
}

export function clearLoginData() {
    Cookies.remove(USER_KEY);
}

export function getAccessToken(): string | undefined {
    const raw = Cookies.get(ACCESS_TOKEN_KEY);
    if (!raw || raw === 'undefined' || raw === 'null') return undefined;
    return raw
}

export function setAccessToken(accessToken: string) {
    Cookies.set(ACCESS_TOKEN_KEY, accessToken);
}

export function clearAccessToken() {
    Cookies.remove(ACCESS_TOKEN_KEY);
}