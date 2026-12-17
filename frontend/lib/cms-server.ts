import {cache} from 'react';
import type {Metadata} from 'next';
import {defaults,type Content,type Page} from './cms-types';
const origin=process.env.SITE_URL||'https://shashtraev.com';
const endpoint=process.env.CMS_INTERNAL_API_URL||'http://127.0.0.1:5007/api';
export const getCms=cache(async():Promise<Content>=>{
 try{const r=await fetch(endpoint.replace(/\/$/,'')+'/cms',{cache:'no-store',signal:AbortSignal.timeout(3500)});if(!r.ok)throw Error('CMS '+r.status);const j=await r.json();if(!j.success||!Array.isArray(j.data?.content?.sections)||!j.data?.content?.settings)throw Error('Invalid CMS response');return j.data.content as Content;}catch{return defaults;}
});
export function siteMetadata(c:Content):Metadata{const s=c.settings;return {metadataBase:new URL(origin),title:{default:s.seoTitle||s.name,template:'%s | '+s.name},description:s.seoDescription,openGraph:{title:s.seoTitle||s.name,description:s.seoDescription,siteName:s.name,...(s.seoImage?{images:[s.seoImage]}:{})},twitter:{card:s.seoImage?'summary_large_image':'summary',title:s.seoTitle||s.name,description:s.seoDescription,...(s.seoImage?{images:[s.seoImage]}:{})},...(s.favicon?{icons:{icon:s.favicon}}:{})};}
export function pageMetadata(p:Page):Metadata{return {title:p.seoTitle||p.title,description:p.seoDescription||p.text.slice(0,155),openGraph:{title:p.seoTitle||p.title,description:p.seoDescription||p.text.slice(0,155),...(p.image?{images:[p.image]}:{})}};}
