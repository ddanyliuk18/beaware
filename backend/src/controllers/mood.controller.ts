import { Request, Response, NextFunction } from 'express';
import { MoodService } from '../services/mood.service';

export const MoodController = {
  async log(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await MoodService.log(req.currentUser!.id, req.body);
      res.status(201).json(result);
    } catch (err) { next(err); }
  },
  async getWorkspaceLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const wid = req.params['workspaceId'] as string;
      const result = await MoodService.getWorkspaceLogs(wid, req.currentUser!.id);
      res.status(200).json(result);
    } catch (err) { next(err); }
  },
  async getMyLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const wid = req.params['workspaceId'] as string;
      const result = await MoodService.getMyLogs(req.currentUser!.id, wid);
      res.status(200).json(result);
    } catch (err) { next(err); }
  },
};
