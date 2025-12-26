"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Application = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const ApplicationSchema = new mongoose_1.default.Schema({
    user: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    job: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'reviewing', 'accepted', 'rejected', 'archived'],
        default: 'pending'
    },
    appliedAt: {
        type: Date,
        default: Date.now
    },
    reviewedAt: Date,
    reviewNotes: String,
    coverLetter: String,
    resumeVersion: String,
    communications: [{
            type: {
                type: String,
                enum: ['message', 'interview', 'offer', 'rejection']
            },
            content: String,
            sender: {
                type: String,
                enum: ['employer', 'applicant']
            },
            sentAt: {
                type: Date,
                default: Date.now
            },
            read: {
                type: Boolean,
                default: false
            }
        }]
}, {
    timestamps: true,
    collection: 'applications'
});
ApplicationSchema.index({ user: 1, job: 1 }, { unique: true });
exports.Application = mongoose_1.default.model('Application', ApplicationSchema);
//# sourceMappingURL=Application.js.map