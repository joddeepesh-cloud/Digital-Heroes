"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const audit_controller_1 = require("../controllers/audit.controller");
const router = (0, express_1.Router)();
// Route logic delegates immediately to controller
router.post('/audit', audit_controller_1.auditController);
exports.default = router;
