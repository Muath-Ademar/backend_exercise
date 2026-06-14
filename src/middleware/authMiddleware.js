import jwt from "jsonwebtoken"
import { prisma } from "../config/db.js"
import { error } from "node:console";


// Read the token from the request
// Check if the token is valid
export const authMiddleware = async (req, res, next) =>{
    console.log("Auth Middleware reached")
    let token;

    if(req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1] // ["Bearer", the token]
    } else if(req.cookies?.jwt){
        token = req.cookies.jwt
    }

    if(!token) {
        return res.status(401).json({error: "Not Authorized, no token provided"})
    }
    try {
        // Verify token is valid and extract user id
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await prisma.user.findUnique({
            where: {id: decoded.id}
        });

        if(!user) {
            return res.status(401).json({ error: "User no longer exists"})
        }

        req.user = user
        next()
    } catch (error) {
        return res.status(401).json({error: "Error with token"})
    }

}