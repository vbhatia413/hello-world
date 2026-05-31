import { api } from './client';
import { ScenarioRequest, ScenarioResult } from '../types';

export const scenarioApi = {
  run: (request: ScenarioRequest) =>
    api.post<ScenarioResult>('/api/scenarios/feasibility', request),
};
