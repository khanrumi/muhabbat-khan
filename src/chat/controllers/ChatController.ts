import { Request, Response, NextFunction } from 'express';
import { ChatService } from '../services/ChatService';
import { AppError } from '../../domain/errors/AppError';

export class ChatController {
  constructor(private chatService: ChatService) {}

  sendMessage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId, question } = req.body;

      if (!userId || !question) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'userId and question are required',
          },
        });
        return;
      }

      const response = await this.chatService.sendMessage({ userId, question });

      res.status(200).json({
        success: true,
        data: response,
      });
    } catch (error) {
      next(error);
    }
  };
}

