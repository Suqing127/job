"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
class Database {
    constructor() {
        this.isConnected = false;
    }
    static getInstance() {
        if (!Database.instance) {
            Database.instance = new Database();
        }
        return Database.instance;
    }
    async connect() {
        if (this.isConnected) {
            console.log('✅ 数据库已连接');
            return;
        }
        try {
            const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/jobs';
            await mongoose_1.default.connect(mongoUri, {
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            });
            this.isConnected = true;
            console.log('✅ MongoDB连接成功');
            mongoose_1.default.connection.on('error', (error) => {
                console.error('❌ MongoDB连接错误:', error);
                this.isConnected = false;
            });
            mongoose_1.default.connection.on('disconnected', () => {
                console.log('⚠️  MongoDB连接断开');
                this.isConnected = false;
            });
            process.on('SIGINT', async () => {
                await mongoose_1.default.connection.close();
                console.log('👋 MongoDB连接已关闭');
                process.exit(0);
            });
        }
        catch (error) {
            console.error('❌ MongoDB连接失败:', error);
            process.exit(1);
        }
    }
    async disconnect() {
        if (this.isConnected) {
            await mongoose_1.default.connection.close();
            this.isConnected = false;
            console.log('👋 MongoDB连接已关闭');
        }
    }
    getConnection() {
        return mongoose_1.default.connection;
    }
    isDatabaseConnected() {
        return this.isConnected;
    }
}
exports.default = Database.getInstance();
//# sourceMappingURL=database.js.map