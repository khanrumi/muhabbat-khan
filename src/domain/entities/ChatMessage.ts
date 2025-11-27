import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { User } from './User';
import { SubscriptionBundle } from './SubscriptionBundle';

@Entity('chat_messages')
export class ChatMessage {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, (user) => user.messages)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ type: 'text' })
  question!: string;

  @Column({ type: 'text' })
  answer!: string;

  @Column({ type: 'int' })
  tokensUsed!: number;

  @Column({ type: 'boolean', default: false })
  usedFreeQuota!: boolean;

  @ManyToOne(() => SubscriptionBundle, { nullable: true })
  @JoinColumn({ name: 'bundle_id' })
  bundle!: SubscriptionBundle | null;

  @Column({ name: 'bundle_id', nullable: true })
  bundleId!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}

