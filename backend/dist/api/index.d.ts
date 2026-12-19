import * as express from 'express';
import { Request, Response } from 'express';
export default function handler(req: Request, res: Response): Promise<any>;
export declare function cronExamReminders(req: Request, res: Response): Promise<express.Response<any, Record<string, any>>>;
