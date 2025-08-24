import { Request, Response } from 'express';

export const getProfile = (req: Request, res: Response) => {
    // The user's auth payload is attached by the authMiddleware
    res.status(200).json({ loggedInUser: req.auth });
};
