import express from 'express';

const router = express.Router();

// TODO: Make this work calling the pathfinding service itself
router.get('/algorithms', (req, res) => {
    return res.json({
        distanceMode: ['taxicab'],
        executionEngine: ['node'],
        pathfinding: ['a_star'],
    });
});

export default router;
