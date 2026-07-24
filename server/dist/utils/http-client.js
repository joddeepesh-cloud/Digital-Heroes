"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpClientError = void 0;
exports.fetchUrl = fetchUrl;
const axios_1 = __importDefault(require("axios"));
class HttpClientError extends Error {
    code;
    status;
    constructor(message, code, status) {
        super(message);
        this.code = code;
        this.status = status;
        this.name = 'HttpClientError';
    }
}
exports.HttpClientError = HttpClientError;
async function fetchUrl(url, timeoutMs = 10000) {
    const start = Date.now();
    try {
        const config = {
            timeout: timeoutMs,
            maxRedirects: 5,
            validateStatus: () => true, // Don't throw on error status codes, we want to parse their content if HTML
            headers: {
                'User-Agent': 'PagePulseWebAuditor/1.0.0 (Digital Heroes Training Task)',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
            },
        };
        const response = await axios_1.default.get(url, config);
        const responseTimeMs = Date.now() - start;
        const contentType = response.headers['content-type'] ? String(response.headers['content-type']) : '';
        // Check if it is HTML
        if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
            throw new HttpClientError(`Target URL did not return HTML content. Received Content-Type: ${contentType}`, 'INVALID_CONTENT_TYPE', 400);
        }
        // Capture the final URL after redirects
        let finalUrl = url;
        if (response.request && response.request.res && response.request.res.responseUrl) {
            finalUrl = response.request.res.responseUrl;
        }
        else if (response.config && response.config.url) {
            finalUrl = response.config.url;
        }
        return {
            status: response.status,
            data: typeof response.data === 'string' ? response.data : '',
            responseTimeMs,
            finalUrl,
            contentType,
        };
    }
    catch (error) {
        if (error instanceof HttpClientError) {
            throw error;
        }
        const responseTimeMs = Date.now() - start;
        if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
            throw new HttpClientError('Request timed out while trying to fetch the URL.', 'TIMEOUT', 504);
        }
        if (error.code === 'ENOTFOUND') {
            throw new HttpClientError('DNS resolution failed: Domain not found.', 'DNS_FAILURE', 400);
        }
        if (error.response) {
            const response = error.response;
            const contentType = response.headers['content-type'] ? String(response.headers['content-type']) : '';
            if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
                throw new HttpClientError(`Target URL did not return HTML content. Received Content-Type: ${contentType}`, 'INVALID_CONTENT_TYPE', 400);
            }
            return {
                status: response.status,
                data: typeof response.data === 'string' ? response.data : '',
                responseTimeMs,
                finalUrl: response.config.url || url,
                contentType,
            };
        }
        throw new HttpClientError(error.message || 'Failed to establish connection to target URL.', error.code || 'CONNECTION_ERROR', 502);
    }
}
