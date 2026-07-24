"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auditController = auditController;
const audit_service_1 = require("../services/audit.service");
const audit_validator_1 = require("../validators/audit.validator");
const http_client_1 = require("../utils/http-client");
const auditService = new audit_service_1.AuditService();
async function auditController(req, res) {
    try {
        const validationResult = (0, audit_validator_1.validateAuditRequest)(req.body);
        if (!validationResult.success) {
            const errorMessages = validationResult.error.errors.map(err => err.message).join(', ');
            res.status(400).json({
                success: false,
                error: errorMessages,
            });
            return;
        }
        const { url } = validationResult.data;
        const report = await auditService.performAudit(url);
        res.status(200).json({
            success: true,
            data: report,
        });
    }
    catch (error) {
        if (error instanceof http_client_1.HttpClientError) {
            res.status(error.status || 400).json({
                success: false,
                error: error.message,
                code: error.code,
            });
            return;
        }
        res.status(500).json({
            success: false,
            error: error.message || 'An unexpected error occurred during page audit.',
            code: 'INTERNAL_SERVER_ERROR',
        });
    }
}
