"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseHtml = parseHtml;
const cheerio = __importStar(require("cheerio"));
function parseHtml(html) {
    const $ = cheerio.load(html);
    // 1. Page title
    let title = $('title').first().text().trim();
    if (!title) {
        title = $('meta[property="og:title"]').attr('content')?.trim() || '';
    }
    // 2. Meta description
    let description = $('meta[name="description"]').attr('content')?.trim() || '';
    if (!description) {
        description = $('meta[property="og:description"]').attr('content')?.trim() || '';
    }
    // 3. Number of H1 tags
    const h1Count = $('h1').length;
    // 4. Number of images missing alt text
    // An image is missing alt text if it has no alt attribute OR if the alt attribute is empty/just spaces
    const images = $('img');
    let missingAltCount = 0;
    images.each((_, element) => {
        const alt = $(element).attr('alt');
        if (alt === undefined || alt.trim() === '') {
            missingAltCount++;
        }
    });
    // 5. Approximate visible word count
    // Remove non-visible content sections
    const root = $('body').length > 0 ? $('body').clone() : $('html').clone();
    root.find('script, style, noscript, svg, iframe, header, footer, nav, head').remove();
    const textContent = root.text() || '';
    const wordCount = calculateWordCount(textContent);
    return {
        title,
        description,
        h1Count,
        missingAltCount,
        wordCount,
    };
}
function calculateWordCount(text) {
    const cleanText = text
        .replace(/\s+/g, ' ')
        .trim();
    if (!cleanText) {
        return 0;
    }
    const words = cleanText.split(' ');
    return words.filter(word => word.length > 0).length;
}
