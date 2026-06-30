import { Request, Response, NextFunction } from 'express';
import { WorkspaceService } from '../services/workspace.service';

export const WorkspaceController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await WorkspaceService.create(req.currentUser!.id, req.body.name);
      res.status(201).json(result);
    } catch (err) { next(err); }
  },
  async join(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await WorkspaceService.join(req.currentUser!.id, req.body.invite_code);
      res.status(200).json(result);
    } catch (err) { next(err); }
  },
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await WorkspaceService.listForUser(req.currentUser!.id);
      res.status(200).json(result);
    } catch (err) { next(err); }
  },
  async getOne(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params['id'] as string;
      const result = await WorkspaceService.getById(id, req.currentUser!.id);
      res.status(200).json(result);
    } catch (err) { next(err); }
  },
};
