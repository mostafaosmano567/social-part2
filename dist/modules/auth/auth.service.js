"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const globalErrorHandling_1 = require("../../common/utils/globalErrorHandling");
const user_repositories_1 = require("../../DB/repositories/user.repositories");
class AuthService {
    _userRepo = new user_repositories_1.UserRepositor();
    constructor() { }
    signup = async (req, res, next) => {
        let { fname, lname, email, password, CPassword, age, gender, phone, role } = req.body;
        const emailExists = await this._userRepo.findOne({
            filter: { email },
            projection: {},
            options: {},
        });
        if (emailExists) {
            throw new globalErrorHandling_1.AppError(`Email:${email} already exists`, 400);
        }
        const newUser = await this._userRepo.createUser({
            fname,
            lname,
            email,
            password,
            CPassword,
            age,
            gender,
            phone,
            role,
        });
        res
            .status(201)
            .json({ message: "User created successfully", user: newUser });
    };
}
exports.default = new AuthService();
