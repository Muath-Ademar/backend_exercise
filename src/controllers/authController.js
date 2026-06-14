import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/generateToken.js";

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        // 1. Validate that all variables exist and are not empty
        if (!name || !email || !password) {
            return res.status(400).json({ 
                error: "Missing required fields. Please provide name, email, and password." 
            });
        }
        
        // 2. Check if user already exists (Safe from undefined crashes now!)
        const userExists = await prisma.user.findUnique({
            where: { email: email },
        });
        
        if (userExists) {
            return res.status(400).json({ error: "User already exists with this email" });
        }
        
        // 3. Hash Password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        // 4. Create User
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword
            }
        });

        // 5. Generate JWT Token
        const token = generateToken(user.id,res);

        res.status(201).json({
            status: "success",
            data: {
                user: {
                    id: user.id,
                    name: name,
                    email: email,
                },
                token
            }
        });

    } catch (error) {
        console.error("FULL ERROR:", error);
        res.status(500).json({ error: error.message });
    }
};

const login = async (req, res) => {
    const {email, password} = req.body

        // Check if email already exists 
        const user = await prisma.user.findUnique({
            where: { email: email },
        });

        if (!user){
            return res.status(401).json({error: "Invalid email or password"})
        }

        // Verify the password
        const isPassword = await bcrypt.compare(password, user.password)

        if(!isPassword){
            return res.status(401).json({ error: "Invalid email or password"})
        }

        // Generate JWT Token
        const token = generateToken(user.id, res)

        res.status(201).json({
            status: "success",
            data: {
                user: {
                    id: user.id,
                    email: email,
                }, 
                token
            }
        });
}   

const logout = async (req, res) => {
    res.cookie("jwt", "", {
        httpOnly: true,
        expires: new Date(0)
    })
    res.status(200).json({
        status: "success",
        message: "Logged out successfully"
    })
}

    
export {register, login, logout}