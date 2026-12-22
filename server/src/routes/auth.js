import {Router} from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {User} from '../models.js';
import {protect,asyncRoute} from '../middleware.js';
const r=Router();
const token=u=>jwt.sign({sub:u._id},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'7d'});
const safe=u=>({id:u._id,name:u.name,email:u.email,preferences:u.preferences});
r.post('/register',asyncRoute(async(req,res)=>{
 const {name,email,password}=req.body;
 if(!name||!email||!password||password.length<8)return res.status(400).json({message:'Name, email and password (8+ chars) required'});
 if(await User.exists({email}))return res.status(409).json({message:'Email already registered'});
 const u=await User.create({name,email,password:await bcrypt.hash(password,12)});
 res.status(201).json({token:token(u),user:safe(u)});
}));
r.post('/login',asyncRoute(async(req,res)=>{
 const u=await User.findOne({email:String(req.body.email||'').toLowerCase()}).select('+password');
 if(!u||!await bcrypt.compare(req.body.password||'',u.password))return res.status(401).json({message:'Invalid credentials'});
 res.json({token:token(u),user:safe(u)});
}));
r.get('/me',protect,(req,res)=>res.json({user:safe(req.user)}));
r.put('/preferences',protect,asyncRoute(async(req,res)=>{
 req.user.preferences={dietary:req.body.dietary||[],allergies:req.body.allergies||[],cuisines:req.body.cuisines||[]};
 await req.user.save();res.json({user:safe(req.user)});
}));
export default r;
