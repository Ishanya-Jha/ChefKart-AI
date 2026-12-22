import jwt from 'jsonwebtoken';
import {User} from './models.js';
export async function protect(req,res,next){
 const token=req.headers.authorization?.startsWith('Bearer ')?req.headers.authorization.slice(7):null;
 if(!token)return res.status(401).json({message:'Authentication required'});
 try{const p=jwt.verify(token,process.env.JWT_SECRET);req.user=await User.findById(p.sub);if(!req.user)return res.status(401).json({message:'User not found'});next();}
 catch{return res.status(401).json({message:'Invalid or expired token'});}
}
export const asyncRoute=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
