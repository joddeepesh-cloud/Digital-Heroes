"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditService = void 0;
const http_client_1 = require("../utils/http-client");
const html_parser_1 = require("../utils/html-parser");
class AuditService {
    async performAudit(url) {
        const fetchResult = await (0, http_client_1.fetchUrl)(url);
        const parsedMetrics = (0, html_parser_1.parseHtml)(fetchResult.data);
        return {
            status: fetchResult.status,
            responseTimeMs: fetchResult.responseTimeMs,
            finalUrl: fetchResult.finalUrl,
            ...parsedMetrics,
        };
    }
}
exports.AuditService = AuditService;
