import { createRequireAuth } from '../../middlewares/requireAuth';
import { createRequirePermission } from '../../middlewares/requirePermission';
import { tokenService } from './services';
import { authConfig } from './services.config';

export const requireAuth = createRequireAuth({
  tokenService,
  pizzeriaOrgId: authConfig.pizzeriaOrgId,
});

export const requirePermission = createRequirePermission();
