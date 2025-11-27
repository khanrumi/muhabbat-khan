import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { ChatMessage } from './ChatMessage';
import { SubscriptionBundle } from './SubscriptionBundle';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  email!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'int', default: 0 })
  freeMessagesUsedThisMonth!: number;

  @Column({ type: 'date', nullable: true })
  lastFreeQuotaResetDate!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => ChatMessage, (message) => message.user)
  messages!: ChatMessage[];

  @OneToMany(() => SubscriptionBundle, (bundle) => bundle.user)
  subscriptionBundles!: SubscriptionBundle[];
}

