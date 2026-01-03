import { Request, Response, NextFunction } from "express";
import { auth } from "../config/auth";
import { fromNodeHeaders } from "better-auth/node";

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers)
        });

        if (!session) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Attach user info to headers or req object for controllers to use
        // Note: In Express, we can modify req object, but TS needs extension.
        // For simplicity, I'll pass it in headers or a custom property if I extended Request.
        // The controller currently expects req.headers['user-id'].
        req.headers['user-id'] = session.user.id;

        next();
    } catch (error) {
        console.error("Auth Middleware Error:", error);
        return res.status(401).json({ message: "Unauthorized" });
    }
};
