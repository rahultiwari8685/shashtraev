// import {Router} from 'express';import {z} from 'zod';import {rateLimit} from 'express-rate-limit';
// import {User,userDTO} from '../models/index.js';import {hashPassword,checkPassword,HttpError} from '../lib/core.js';import {email,password,str} from '../lib/validation.js';import {signToken,authenticate} from '../middleware/auth.js';
// export function authRoutes(config){const r=Router();const limiter=rateLimit({windowMs:15*60*1000,limit:15,standardHeaders:'draft-7',legacyHeaders:false,message:{success:false,message:'Too many authentication attempts'}});r.post('/register',limiter,async(req,res)=>{const p=z.object({name:str(),email,password}).strict().parse(req.body);const u=await User.create({name:p.name,email:p.email,passwordHash:await hashPassword(p.password)});res.status(201).json({success:true,data:{user:userDTO(u),token:signToken(u,config)}});});r.post('/login',limiter,async(req,res)=>{const p=z.object({email,password:z.string().min(1).max(128)}).strict().parse(req.body);const u=await User.findOne({email:p.email}).select('+passwordHash');const valid=await checkPassword(p.password,u?.passwordHash||'00000000000000000000000000000000:'+ '0'.repeat(128));if(!u?.active||!valid)throw new HttpError(401,'Invalid email or password');res.json({success:true,data:{user:userDTO(u),token:signToken(u,config)}});});r.get('/me',authenticate(config),(req,res)=>res.json({success:true,data:userDTO(req.user)}));return r;}


import { Router } from "express";
import { z } from "zod";
import { rateLimit } from "express-rate-limit";
import { User, userDTO } from "../models/index.js";
import { hashPassword, checkPassword, HttpError } from "../lib/core.js";
import { email, password, str } from "../lib/validation.js";
import { signToken, authenticate } from "../middleware/auth.js";
export function authRoutes(config) {
  const r = Router();
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 15,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Too many authentication attempts" },
  });
  r.post("/register", limiter, async (req, res) => {
    const p = z
      .object({ name: str(), email, password })
      .strict()
      .parse(req.body);
    const u = await User.create({
      name: p.name,
      email: p.email,
      passwordHash: await hashPassword(p.password),
    });
    res
      .status(201)
      .json({
        success: true,
        data: { user: userDTO(u), token: signToken(u, config) },
      });
  });
  r.post("/login", limiter, async (req, res) => {
    const p = z
      .object({ email, password: z.string().min(1).max(128) })
      .strict()
      .parse(req.body);
    const u = await User.findOne({ email: p.email }).select("+passwordHash");
    const valid = await checkPassword(
      p.password,
      u?.passwordHash || "00000000000000000000000000000000:" + "0".repeat(128),
    );
    if (!u?.active || !valid)
      throw new HttpError(401, "Invalid email or password");
    res.json({
      success: true,
      data: { user: userDTO(u), token: signToken(u, config) },
    });
  });
  r.get("/me", authenticate(config), (req, res) =>
    res.json({ success: true, data: userDTO(req.user) }),
  );
  return r;
}
