"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_service_1 = __importDefault(require("./auth.service"));
const auth_validtion_1 = require("./auth.validtion");
const validtion_1 = require("../../common/middleware/validtion");
const authRouter = (0, express_1.Router)();
authRouter.post("/signup", (0, validtion_1.Validation)(auth_validtion_1.signUpSchema), auth_service_1.default.signup);
exports.default = authRouter;
