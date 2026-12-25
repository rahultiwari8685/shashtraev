// import {Router} from 'express';import {Brand,Category,Blog,User} from '../models/index.js';import {slug,pageQuery,paginate,objectId} from '../lib/validation.js';import {HttpError} from '../lib/core.js';
// const articleDTO=({_id,slug,author,...rest})=>({id:slug,...rest});
// export function contentRoutes(){const r=Router();r.get('/brands',async(req,res)=>res.json({success:true,...await paginate(Brand,{},pageQuery.parse(req.query),{name:1})}));r.get('/categories',async(req,res)=>res.json({success:true,...await paginate(Category,{},pageQuery.parse(req.query),{name:1})}));r.get('/blog',async(req,res)=>res.json({success:true,...await paginate(Blog,{status:'published'},pageQuery.parse(req.query),undefined,articleDTO)}));r.get('/blog/:id',async(req,res)=>{const a=await Blog.findOne({slug:slug.parse(req.params.id),status:'published'}).lean();if(!a)throw new HttpError(404,'Article not found');res.json({success:true,data:articleDTO(a)});});r.get('/dealers',async(req,res)=>res.json({success:true,...await paginate(User,{role:'dealer',active:true},pageQuery.parse(req.query),{name:1},u=>({id:String(u._id),name:u.name}))}));r.get('/dealers/:id',async(req,res)=>{const u=await User.findOne({_id:objectId.parse(req.params.id),role:'dealer',active:true});if(!u)throw new HttpError(404,'Dealer not found');res.json({success:true,data:{id:u.id,name:u.name}});});return r;}


import { Router } from "express";
import { Brand, Category, Blog, User } from "../models/index.js";
import { slug, pageQuery, paginate, objectId } from "../lib/validation.js";
import { HttpError } from "../lib/core.js";
const articleDTO = ({ _id, slug, author, ...rest }) => ({ id: slug, ...rest });
export function contentRoutes() {
  const r = Router();
  r.get("/brands", async (req, res) =>
    res.json({
      success: true,
      ...(await paginate(Brand, {}, pageQuery.parse(req.query), { name: 1 })),
    }),
  );
  r.get("/categories", async (req, res) =>
    res.json({
      success: true,
      ...(await paginate(Category, {}, pageQuery.parse(req.query), {
        name: 1,
      })),
    }),
  );
  r.get("/blog", async (req, res) =>
    res.json({
      success: true,
      ...(await paginate(
        Blog,
        { status: "published" },
        pageQuery.parse(req.query),
        undefined,
        articleDTO,
      )),
    }),
  );
  r.get("/blog/:id", async (req, res) => {
    const a = await Blog.findOne({
      slug: slug.parse(req.params.id),
      status: "published",
    }).lean();
    if (!a) throw new HttpError(404, "Article not found");
    res.json({ success: true, data: articleDTO(a) });
  });
  r.get("/dealers", async (req, res) =>
    res.json({
      success: true,
      ...(await paginate(
        User,
        { role: "dealer", active: true },
        pageQuery.parse(req.query),
        { name: 1 },
        (u) => ({ id: String(u._id), name: u.name }),
      )),
    }),
  );
  r.get("/dealers/:id", async (req, res) => {
    const u = await User.findOne({
      _id: objectId.parse(req.params.id),
      role: "dealer",
      active: true,
    });
    if (!u) throw new HttpError(404, "Dealer not found");
    res.json({ success: true, data: { id: u.id, name: u.name } });
  });
  return r;
}
