import { tokenConfig } from './services.config';
import { TokenService } from '../../services/TokenService';

export const tokenService = new TokenService(tokenConfig);
