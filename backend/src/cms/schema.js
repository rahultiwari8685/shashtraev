// import { z } from 'zod';
// import {keys,safeLink} from './content.js';
// export {defaults,publicContent,imageType} from './content.js';
// const text=(n=200)=>z.string().max(n);
// const required=(n=200)=>text(n).refine(x=>x.trim().length>0,'Required');
// const link=text(1000).refine(safeLink,'Use an http(s) URL or a local /path');
// const slug=z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
// const id=z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
// const unique=(schema,max=30,key='id')=>z.array(schema).max(max).refine(xs=>new Set(xs.map(x=>x[key])).size===xs.length,'Duplicate identifier');
// const common={id,active:z.boolean()};
// const item=z.object({...common,title:required(),text:text(2000),image:link,href:link,button:text(80)}).strict();
// const service=item.extend({icon:z.enum(['search','handshake','wallet','wrench','shield','car','pin','arrow'])});
// const page=z.object({...common,slug,title:required(),text:text(20000),image:link,seoTitle:text(200),seoDescription:text(500)}).strict();
// const nav=z.object({...common,label:required(80),href:link.refine(Boolean,'Link required')}).strict();
// export const cmsSchema=z.object({
//  sections:unique(z.object({id:z.enum(keys),active:z.boolean(),title:text(),subtitle:text(1000)}).strict(),keys.length).refine(xs=>xs.length===keys.length,'Every section must be present'),
//  sliders:unique(item,15),services:unique(service,20),benefits:unique(service,20),testimonials:unique(z.object({...common,name:required(),role:text(),text:required(2000),image:link}).strict(),20),advertisements:unique(item,20),
//  pages:unique(page,20,'slug').refine(xs=>new Set(xs.map(x=>x.id)).size===xs.length,'Duplicate page ID'),
//  settings:z.object({name:required(80),tagline:text(120),logo:link,favicon:link,email:z.union([z.literal(''),z.string().email().max(200)]),phone:text(50),address:text(500),footerText:text(1000),copyright:text(200),replaceHeaderLinks:z.boolean(),replaceFooterLinks:z.boolean(),footerHeading:text(120),footerTagline:text(120),headerLinks:unique(nav,20),footerLinks:unique(nav,30),social:unique(z.object({...common,platform:required(40),href:link.refine(Boolean,'Link required')}).strict(),15),seoTitle:text(200),seoDescription:text(500),seoImage:link}).strict()
// }).strict();


import { z } from "zod";
import { keys, safeLink } from "./content.js";
export { defaults, publicContent, imageType } from "./content.js";
const text = (n = 200) => z.string().max(n);
const required = (n = 200) =>
  text(n).refine((x) => x.trim().length > 0, "Required");
const link = text(1000).refine(safeLink, "Use an http(s) URL or a local /path");
const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(100);
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
const unique = (schema, max = 30, key = "id") =>
  z
    .array(schema)
    .max(max)
    .refine(
      (xs) => new Set(xs.map((x) => x[key])).size === xs.length,
      "Duplicate identifier",
    );
const common = { id, active: z.boolean() };
const item = z
  .object({
    ...common,
    title: required(),
    text: text(2000),
    image: link,
    href: link,
    button: text(80),
  })
  .strict();
const service = item.extend({
  icon: z.enum([
    "search",
    "handshake",
    "wallet",
    "wrench",
    "shield",
    "car",
    "pin",
    "arrow",
  ]),
});
const page = z
  .object({
    ...common,
    slug,
    title: required(),
    text: text(20000),
    image: link,
    seoTitle: text(200),
    seoDescription: text(500),
  })
  .strict();
const nav = z
  .object({
    ...common,
    label: required(80),
    href: link.refine(Boolean, "Link required"),
  })
  .strict();
export const cmsSchema = z
  .object({
    sections: unique(
      z
        .object({
          id: z.enum(keys),
          active: z.boolean(),
          title: text(),
          subtitle: text(1000),
        })
        .strict(),
      keys.length,
    ).refine(
      (xs) => xs.length === keys.length,
      "Every section must be present",
    ),
    sliders: unique(item, 15),
    services: unique(service, 20),
    benefits: unique(service, 20),
    testimonials: unique(
      z
        .object({
          ...common,
          name: required(),
          role: text(),
          text: required(2000),
          image: link,
        })
        .strict(),
      20,
    ),
    advertisements: unique(item, 20),
    pages: unique(page, 20, "slug").refine(
      (xs) => new Set(xs.map((x) => x.id)).size === xs.length,
      "Duplicate page ID",
    ),
    settings: z
      .object({
        name: required(80),
        tagline: text(120),
        logo: link,
        favicon: link,
        email: z.union([z.literal(""), z.string().email().max(200)]),
        phone: text(50),
        address: text(500),
        footerText: text(1000),
        copyright: text(200),
        replaceHeaderLinks: z.boolean(),
        replaceFooterLinks: z.boolean(),
        footerHeading: text(120),
        footerTagline: text(120),
        headerLinks: unique(nav, 20),
        footerLinks: unique(nav, 30),
        social: unique(
          z
            .object({
              ...common,
              platform: required(40),
              href: link.refine(Boolean, "Link required"),
            })
            .strict(),
          15,
        ),
        seoTitle: text(200),
        seoDescription: text(500),
        seoImage: link,
      })
      .strict(),
  })
  .strict();
