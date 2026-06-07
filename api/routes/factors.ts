import { Router } from 'express';
import { mockFactorVersions, mockFactors } from '../data/mockData';
import type { EmissionFactor, UnitConversionRequest } from '../../src/models/factor';
import { convertUnit } from '../../src/utils/unitConverter';

const router = Router();

let factors: EmissionFactor[] = [...mockFactors];
const versions = [...mockFactorVersions];

router.get('/', (req, res) => {
  const { scope, version } = req.query;
  let list = factors;
  if (scope) list = list.filter((f) => f.scope === scope);
  if (version) list = list.filter((f) => f.version === version);
  res.json(list);
});

router.get('/versions', (_req, res) => {
  res.json(versions);
});

router.post('/convert', (req, res) => {
  const body = req.body as UnitConversionRequest;
  const result = convertUnit(body);
  res.json(result);
});

router.post('/', (req, res) => {
  const data = req.body as Omit<EmissionFactor, 'id'>;
  const newFactor: EmissionFactor = { ...data, id: `f-${Date.now()}` };
  factors.push(newFactor);
  res.status(201).json(newFactor);
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const idx = factors.findIndex((f) => f.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  factors[idx] = { ...factors[idx], ...req.body };
  res.json(factors[idx]);
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  factors = factors.filter((f) => f.id !== id);
  res.json({ success: true });
});

export default router;
