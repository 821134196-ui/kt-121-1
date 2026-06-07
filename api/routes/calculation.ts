import { Router } from 'express';
import { calculateEmissions } from '../../src/engine/calculator';
import { mockActivityData, mockEmissionSources, mockFactors, mockCalculationTasks } from '../data/mockData';
import type { CalculationRunRequest } from '../../src/models/calculation';

const router = Router();

const results: unknown[] = [];

router.get('/tasks', (_req, res) => {
  res.json(mockCalculationTasks);
});

router.get('/results', (_req, res) => {
  res.json(results);
});

router.post('/run', (req, res) => {
  const body = req.body as CalculationRunRequest;
  const result = calculateEmissions(body, mockEmissionSources, mockActivityData, mockFactors);
  results.push(result);
  res.json(result);
});

export default router;
