import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { ChatMessage } from '../../domain/entities/ChatMessage';

export interface IChatMessageRepository {
  save(message: ChatMessage): Promise<ChatMessage>;
  findByUserId(userId: string, limit?: number): Promise<ChatMessage[]>;
}

export class ChatMessageRepository implements IChatMessageRepository {
  private repository: Repository<ChatMessage>;

  constructor() {
    this.repository = AppDataSource.getRepository(ChatMessage);
  }

  async save(message: ChatMessage): Promise<ChatMessage> {
    return this.repository.save(message);
  }

  async findByUserId(userId: string, limit?: number): Promise<ChatMessage[]> {
    const query = this.repository
      .createQueryBuilder('message')
      .where('message.userId = :userId', { userId })
      .orderBy('message.createdAt', 'DESC');

    if (limit) {
      query.limit(limit);
    }

    return query.getMany();
  }
}

