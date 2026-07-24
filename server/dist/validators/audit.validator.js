"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auditRequestSchema = void 0;
exports.validateAuditRequest = validateAuditRequest;
const zod_1 = require("zod");
exports.auditRequestSchema = zod_1.z.object({
    url: zod_1.z
        .string({
        required_error: 'URL is required',
        invalid_type_error: 'URL must be a string',
    })
        .trim()
        .min(1, 'URL cannot be empty')
        .refine((val) => {
        try {
            const parsed = new URL(val);
            return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        }
        catch (e) {
            return false;
        }
    }, {
        message: 'Invalid URL. URL must start with http:// or https:// and be a valid web address.',
    }),
});
function validateAuditRequest(data) {
    return exports.auditRequestSchema.safeParse(data);
}
