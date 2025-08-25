import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, ManyToMany, JoinTable } from 'typeorm';
import { Host } from './Host';
import { Guest } from './Guest';

@Entity('events')
export class Event {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    @Column()
    templateId!: string;

    @Column('jsonb', { nullable: true })
    templateVariables!: { name: string; defaultValue?: string; }[];

    @ManyToOne(() => Host, host => host.events)
    host!: Host;

    @ManyToMany(() => Guest, guest => guest.events)
    @JoinTable()
    guests!: Guest[];
}
