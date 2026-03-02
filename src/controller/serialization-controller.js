import express from 'express';
import validationMiddleware from '../middleware/validation-middleware.js';
import {
    DeserializeObstaclesBody,
    DeserializePathBody,
    SerializeObstaclesBody,
    SerializePathBody,
} from '../schemas/serialization-schemas.js';
import {
    deserializeObstacles,
    deserializePath,
    serializeObstacles,
    serializePath,
} from '../utils/pathfinding-serialization-utils.js';

import { withTracking } from '../middleware/tracking-middleware.js';

const router = express.Router();

router.post(
    '/obstacles/serialize',
    validationMiddleware(SerializeObstaclesBody),
    withTracking(serializeObstaclesHandler),
);

router.post(
    '/obstacles/deserialize',
    validationMiddleware(DeserializeObstaclesBody),
    withTracking(deserializeObstaclesHandler),
);

router.post(
    '/path/serialize',
    validationMiddleware(SerializePathBody),
    withTracking(serializePathHandler),
);

router.post(
    '/path/deserialize',
    validationMiddleware(DeserializePathBody),
    withTracking(deserializePathHandler),
);

function bufferToBase64(buf) {
    return Buffer.from(buf).toString('base64');
}

function base64ToBuffer(b64) {
    return Uint8Array.from(Buffer.from(b64, 'base64'));
}

async function serializeObstaclesHandler(req, res) {
    try {
        const { width, height, obstacles } = req.body;
        const result = serializeObstacles({ height, obstacles, width });
        res.json({ data: bufferToBase64(result) });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

async function deserializeObstaclesHandler(req, res) {
    try {
        const { width, height, data } = req.body;
        const buffer = base64ToBuffer(data);
        const obstacles = deserializeObstacles({ buffer, height, width });
        res.json({ obstacles });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

async function serializePathHandler(req, res) {
    try {
        const { path } = req.body;
        const result = serializePath({ path });
        res.json({ data: bufferToBase64(result) });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

async function deserializePathHandler(req, res) {
    try {
        const { start, data } = req.body;
        const buffer = base64ToBuffer(data);
        const path = deserializePath({ buffer, start });
        res.json({ path });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

export default router;
