import { Router } from 'express';
import {
  mockActivityData,
  mockEmissionSources,
  getSourcesWithActivities,
} from '../data/mockData';
import type { ActivityData, EmissionSource } from '../../src/models/emission';

const router = Router();

let sources: EmissionSource[] = [...mockEmissionSources];
let activities: ActivityData[] = [...mockActivityData];

router.get('/', (_req, res) => {
  res.json({ sources, activities });
});

router.get('/with-activities', (_req, res) => {
  const withAct = sources.map((s) => ({
    ...s,
    activities: activities.filter((a) => a.sourceId === s.id),
  }));
  res.json(withAct);
});

router.post('/', (req, res) => {
  const data = req.body as Omit<EmissionSource, 'id' | 'createdAt' | 'updatedAt'>;
  const newSrc: EmissionSource = {
    ...data,
    id: `src-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  sources.push(newSrc);
  res.status(201).json(newSrc);
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const idx = sources.findIndex((s) => s.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  sources[idx] = { ...sources[idx], ...req.body, updatedAt: new Date().toISOString() };
  res.json(sources[idx]);
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  sources = sources.filter((s) => s.id !== id);
  activities = activities.filter((a) => a.sourceId !== id);
  res.json({ success: true });
});

router.post('/batch-activities', (req, res) => {
  const list = req.body as Omit<ActivityData, 'id' | 'enteredAt'>[];
  const created: ActivityData[] = list.map((a) => ({
    ...a,
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    enteredAt: new Date().toISOString(),
  }));
  activities.push(...created);
  res.status(201).json(created);
});

export default router;
