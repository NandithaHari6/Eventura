import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { Event } from './Event';

@Entity('guests')
export class Guest {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    @Column({ nullable: true })
    email?: string;

    @Column({ nullable: true })
    phone_number?: string;

    @Column('jsonb', { nullable: true })
    templateData?: Record<string, any>;

    @ManyToMany(() => Event, event => event.guests)
    events!: Event[];
}
