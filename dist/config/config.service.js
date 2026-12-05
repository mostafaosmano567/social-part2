"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AWS_REGION = exports.AWS_BUCKET_NAME = exports.AWS_ACCESS_KEY = exports.AWS_SECRET_KEY = exports.REDIS_URL = exports.PASSWORD = exports.EMAIL = exports.PORT = void 0;
const dotenv_1 = require("dotenv");
const node_path_1 = require("node:path");
const NODE_ENV = process.env.NODE_ENV;
const envPath = {
    development: ".env.development",
    production: ".env.production",
};
(0, dotenv_1.config)({ path: (0, node_path_1.resolve)(envPath[NODE_ENV]) });
exports.PORT = +process.env.PORT;
exports.EMAIL = +process.env.EMAIL;
exports.PASSWORD = +process.env.PASSWORD;
exports.REDIS_URL = +process.env.REDIS_URL;
exports.AWS_SECRET_KEY = +process.env.AWS_SECRET_KEY;
exports.AWS_ACCESS_KEY = +process.env.AWS_ACCESS_KEY;
exports.AWS_BUCKET_NAME = +process.env.AWS_BUCKET_NAME;
exports.AWS_REGION = +process.env.AWS_REGION;
