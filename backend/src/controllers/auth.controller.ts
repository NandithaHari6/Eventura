import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Host } from '../entity/Host';
import * as jwt from 'jsonwebtoken';

const hostRepository = AppDataSource.getRepository(Host);

export const register = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const existingHost = await hostRepository.findOne({ where: { email } });
        if (existingHost) {
            return res.status(409).json({ message: 'Email already in use' });
        }

        const host = new Host();
        host.email = email;
        host.password = password;

        await hostRepository.save(host);

        res.status(201).json({ message: 'Host registered successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};

export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const host = await hostRepository.findOne({ where: { email } });
        if (!host || !(await host.validatePassword(password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: host.id, email: host.email },
            process.env.JWT_SECRET!,
            { expiresIn: '1h' }
        );

        res.status(200).json({ token });
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};
