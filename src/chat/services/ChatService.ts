import { UserRepository, IUserRepository } from '../repositories/UserRepository';
import { ChatMessageRepository, IChatMessageRepository } from '../repositories/ChatMessageRepository';
import { SubscriptionBundleRepository } from '../../subscriptions/repositories/SubscriptionBundleRepository';
import { User } from '../../domain/entities/User';
import { ChatMessage } from '../../domain/entities/ChatMessage';
import {
  QuotaExceededError,
  NotFoundError,
} from '../../domain/errors/AppError';

export interface ChatRequest {
  userId: string;
  question: string;
}

export interface ChatResponse {
  id: string;
  question: string;
  answer: string;
  tokensUsed: number;
  createdAt: Date;
}

interface QuotaResult {
  usedFreeQuota: boolean;
  bundleId?: string;
}

export interface IChatService {
  sendMessage(request: ChatRequest): Promise<ChatResponse>;
  resetFreeQuotaIfNeeded(user: User): Promise<void>;
  checkAndDeductQuota(userId: string): Promise<QuotaResult>;
}

export class ChatService implements IChatService {
  private readonly FREE_MESSAGES_PER_MONTH = 3;
  private readonly MOCK_API_DELAY_MS = 1000; // 1 second delay

  constructor(
    private userRepository: IUserRepository,
    private chatMessageRepository: IChatMessageRepository,
    private subscriptionRepository: SubscriptionBundleRepository
  ) {}

  async sendMessage(request: ChatRequest): Promise<ChatResponse> {
    // Find user
    const user = await this.userRepository.findById(request.userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    // Reset free quota if needed
    await this.resetFreeQuotaIfNeeded(user);

    // Reload user after potential reset
    const updatedUser = await this.userRepository.findById(request.userId);
    if (!updatedUser) {
      throw new NotFoundError('User');
    }

    // Check quota and determine what to use
    const quotaResult = await this.checkAndDeductQuota(request.userId);
    const usedFreeQuota = quotaResult.usedFreeQuota;
    let bundleId: string | null = quotaResult.bundleId || null;

    // Simulate OpenAI API delay
    await this.simulateApiDelay();

    // Generate mocked response
    const mockedResponse = this.generateMockedResponse(request.question);
    const tokensUsed = this.calculateTokens(request.question, mockedResponse);

    // Reload user for final message creation
    const finalUser = await this.userRepository.findById(request.userId);
    if (!finalUser) {
      throw new NotFoundError('User');
    }

    // Create and save message
    const message = new ChatMessage();
    message.userId = request.userId;
    message.user = finalUser;
    message.question = request.question;
    message.answer = mockedResponse;
    message.tokensUsed = tokensUsed;
    message.usedFreeQuota = usedFreeQuota;
    message.bundleId = bundleId;

    const savedMessage = await this.chatMessageRepository.save(message);

    return {
      id: savedMessage.id,
      question: savedMessage.question,
      answer: savedMessage.answer,
      tokensUsed: savedMessage.tokensUsed,
      createdAt: savedMessage.createdAt,
    };
  }

  async resetFreeQuotaIfNeeded(user: User): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastReset = user.lastFreeQuotaResetDate
      ? new Date(user.lastFreeQuotaResetDate)
      : null;

    // Check if we're in a new month compared to last reset
    const isNewMonth =
      !lastReset ||
      lastReset.getMonth() !== today.getMonth() ||
      lastReset.getFullYear() !== today.getFullYear();

    // Reset on the 1st of each month (as per requirement)
    // Also reset if we detect a new month (handles edge cases where system was down on 1st)
    const isFirstOfMonth = today.getDate() === 1;
    if (isNewMonth && (isFirstOfMonth || !lastReset)) {
      await this.userRepository.updateFreeQuota(user.id, 0, today);
    }
  }

  async checkAndDeductQuota(userId: string): Promise<QuotaResult> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    // Reset quota if needed
    await this.resetFreeQuotaIfNeeded(user);

    // Reload user after potential reset
    const updatedUser = await this.userRepository.findById(userId);
    if (!updatedUser) {
      throw new NotFoundError('User');
    }

    // Check free quota
    if (updatedUser.freeMessagesUsedThisMonth < this.FREE_MESSAGES_PER_MONTH) {
      // Use free quota
      await this.userRepository.updateFreeQuota(
        userId,
        updatedUser.freeMessagesUsedThisMonth + 1,
        updatedUser.lastFreeQuotaResetDate || new Date()
      );
      return { usedFreeQuota: true };
    }

    // Check subscription bundles
    const activeBundle = await this.subscriptionRepository.findLatestWithRemainingQuota(userId);

    if (!activeBundle || (activeBundle.remainingMessages <= 0 && activeBundle.remainingMessages !== -1)) {
      throw new QuotaExceededError(
        'You have exceeded your free quota and have no active subscription with remaining messages.'
      );
    }

    // Deduct from bundle (Enterprise has -1 for unlimited, so don't deduct)
    if (activeBundle.remainingMessages !== -1) {
      await this.subscriptionRepository.updateRemainingMessages(
        activeBundle.id,
        activeBundle.remainingMessages - 1
      );
    }

    return { usedFreeQuota: false, bundleId: activeBundle.id };
  }

  private async simulateApiDelay(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, this.MOCK_API_DELAY_MS));
  }

  private generateMockedResponse(question: string): string {
    // Simple mocked response
    return `This is a mocked AI response to your question: "${question}". The AI has processed your request and provided this simulated answer.`;
  }

  private calculateTokens(question: string, answer: string): number {
    // Simple token estimation: ~4 characters per token
    const questionTokens = Math.ceil(question.length / 4);
    const answerTokens = Math.ceil(answer.length / 4);
    return questionTokens + answerTokens;
  }
}

