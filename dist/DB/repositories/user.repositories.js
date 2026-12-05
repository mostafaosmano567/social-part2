"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepositor = void 0;
const db_repositories_1 = require("./db.repositories");
const user_model_1 = require("../models/user.model");
class UserRepositor extends db_repositories_1.DBrepository {
    model;
    constructor(model = user_model_1.UserModel) {
        super(model);
        this.model = model;
    }
    createUser = async (data) => {
        return await this.model.create([data]);
    };
}
exports.UserRepositor = UserRepositor;
