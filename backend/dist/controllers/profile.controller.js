"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = void 0;
const getProfile = (req, res) => {
    // The user's auth payload is attached by the authMiddleware
    res.status(200).json({ loggedInUser: req.auth });
};
exports.getProfile = getProfile;
