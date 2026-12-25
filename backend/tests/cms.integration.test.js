// import test from 'node:test';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
// import {defaults,cmsSchema} from '../src/cms/schema.js';
// import {imageType} from '../src/cms/content.js';
// test('CMS schema validates defaults and rejects invalid content',()=>{assert.equal(cmsSchema.safeParse(defaults).success,true);const c=structuredClone(defaults);c.settings.logo='javascript:alert(1)';assert.equal(cmsSchema.safeParse(c).success,false);c.settings.logo='';c.sections.pop();assert.equal(cmsSchema.safeParse(c).success,false);});
// test('CMS HTTP access, publication, concurrency and media', {skip:!process.env.TEST_MONGODB_URI},async()=>{
//  const {default:mongoose}=await import('mongoose');const {createApp}=await import('../src/app.js');const {User,Brand}=await import('../src/models/index.js');const {signToken}=await import('../src/middleware/auth.js');
//  const name='shashtraev_cms_test_'+randomUUID().replaceAll('-','');const uri=new URL(process.env.TEST_MONGODB_URI);uri.pathname='/'+name;const config={mongoUri:uri.toString(),jwtSecret:'test-only-1234567890123456789012345678901234567890',origins:[],trustProxy:false};let server;
//  try{await mongoose.connect(config.mongoUri);assert.equal(mongoose.connection.name,name);server=createApp(config).listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject)});const base=`http://127.0.0.1:${server.address().port}/api`;
//  const admin=await User.create({name:'Admin',email:'admin@example.test',passwordHash:'test-only',role:'admin'});const customer=await User.create({name:'Customer',email:'customer@example.test',passwordHash:'test-only',role:'customer'});const at=signToken(admin,config),ct=signToken(customer,config);
//  await Brand.create({name:'Test brand',slug:'test-brand'});
//  const call=async(path,method='GET',body,token)=>{const r=await fetch(base+path,{method,headers:{...(body!==undefined?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body)});return [r.status,await r.json()]};
//  assert.equal((await call('/admin/cms'))[0],401);assert.equal((await call('/admin/cms','GET',undefined,ct))[0],403);
//  const [,d]=await call('/admin/cms','GET',undefined,at);assert.equal(d.data.version,0);const c=structuredClone(d.data.content);c.sliders.push({id:'banner',title:'Test title',text:'',image:'',href:'/listings',button:'Explore',active:true},{id:'draft',title:'Draft banner',text:'',image:'',href:'',button:'',active:false});c.pages.push({id:'page',slug:'private-page',title:'Unpublished',text:'Draft content',image:'',seoTitle:'',seoDescription:'',active:false});
//  assert.equal((await call('/admin/cms','PUT',{version:0,content:c},at))[0],200);assert.equal((await call('/admin/cms','PUT',{version:0,content:c},at))[0],409);const [,pub]=await call('/cms');assert.equal(pub.data.content.sliders.length,1);assert.equal(pub.data.content.pages.length,0);assert.equal(await Brand.countDocuments(),1);
//  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aFJkAAAAASUVORK5CYII=','base64');assert.equal(imageType(png),'image/png');const upload=await fetch(base+'/admin/cms/media?name=pixel.png',{method:'POST',headers:{'Content-Type':'image/png',Authorization:'Bearer '+at},body:png});assert.equal(upload.status,201);const {data:media}=await upload.json();const image=await fetch(base+media.path);assert.equal(image.headers.get('content-type'),'image/png');assert.deepEqual(Buffer.from(await image.arrayBuffer()),png);assert.equal((await call('/admin/cms/media/'+media.id,'PATCH',{archived:true},at))[0],200);assert.equal((await fetch(base+media.path)).status,200);const invalid=await fetch(base+'/admin/cms/media',{method:'POST',headers:{'Content-Type':'image/png',Authorization:'Bearer '+at},body:Buffer.from('not an image')});assert.equal(invalid.status,415);
//  }finally{if(server)await new Promise(resolve=>server.close(resolve));if(mongoose.connection.readyState===1&&mongoose.connection.name===name)await mongoose.connection.dropDatabase();await mongoose.disconnect();}
// });


import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { defaults, cmsSchema } from "../src/cms/schema.js";
import { imageType } from "../src/cms/content.js";
test("CMS schema validates defaults and rejects invalid content", () => {
  assert.equal(cmsSchema.safeParse(defaults).success, true);
  const c = structuredClone(defaults);
  c.settings.logo = "javascript:alert(1)";
  assert.equal(cmsSchema.safeParse(c).success, false);
  c.settings.logo = "";
  c.sections.pop();
  assert.equal(cmsSchema.safeParse(c).success, false);
});
test(
  "CMS HTTP access, publication, concurrency and media",
  { skip: !process.env.TEST_MONGODB_URI },
  async () => {
    const { default: mongoose } = await import("mongoose");
    const { createApp } = await import("../src/app.js");
    const { User, Brand } = await import("../src/models/index.js");
    const { signToken } = await import("../src/middleware/auth.js");
    const name = "shashtraev_cms_test_" + randomUUID().replaceAll("-", "");
    const uri = new URL(process.env.TEST_MONGODB_URI);
    uri.pathname = "/" + name;
    const config = {
      mongoUri: uri.toString(),
      jwtSecret: "test-only-1234567890123456789012345678901234567890",
      origins: [],
      trustProxy: false,
    };
    let server;
    try {
      await mongoose.connect(config.mongoUri);
      assert.equal(mongoose.connection.name, name);
      server = createApp(config).listen(0, "127.0.0.1");
      await new Promise((resolve, reject) => {
        server.once("listening", resolve);
        server.once("error", reject);
      });
      const base = `http://127.0.0.1:${server.address().port}/api`;
      const admin = await User.create({
        name: "Admin",
        email: "admin@example.test",
        passwordHash: "test-only",
        role: "admin",
      });
      const customer = await User.create({
        name: "Customer",
        email: "customer@example.test",
        passwordHash: "test-only",
        role: "customer",
      });
      const at = signToken(admin, config),
        ct = signToken(customer, config);
      await Brand.create({ name: "Test brand", slug: "test-brand" });
      const call = async (path, method = "GET", body, token) => {
        const r = await fetch(base + path, {
          method,
          headers: {
            ...(body !== undefined
              ? { "Content-Type": "application/json" }
              : {}),
            ...(token ? { Authorization: "Bearer " + token } : {}),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
        return [r.status, await r.json()];
      };
      assert.equal((await call("/admin/cms"))[0], 401);
      assert.equal((await call("/admin/cms", "GET", undefined, ct))[0], 403);
      const [, d] = await call("/admin/cms", "GET", undefined, at);
      assert.equal(d.data.version, 0);
      const c = structuredClone(d.data.content);
      c.sliders.push(
        {
          id: "banner",
          title: "Test title",
          text: "",
          image: "",
          href: "/listings",
          button: "Explore",
          active: true,
        },
        {
          id: "draft",
          title: "Draft banner",
          text: "",
          image: "",
          href: "",
          button: "",
          active: false,
        },
      );
      c.pages.push({
        id: "page",
        slug: "private-page",
        title: "Unpublished",
        text: "Draft content",
        image: "",
        seoTitle: "",
        seoDescription: "",
        active: false,
      });
      assert.equal(
        (await call("/admin/cms", "PUT", { version: 0, content: c }, at))[0],
        200,
      );
      assert.equal(
        (await call("/admin/cms", "PUT", { version: 0, content: c }, at))[0],
        409,
      );
      const [, pub] = await call("/cms");
      assert.equal(pub.data.content.sliders.length, 1);
      assert.equal(pub.data.content.pages.length, 0);
      assert.equal(await Brand.countDocuments(), 1);
      const png = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aFJkAAAAASUVORK5CYII=",
        "base64",
      );
      assert.equal(imageType(png), "image/png");
      const upload = await fetch(base + "/admin/cms/media?name=pixel.png", {
        method: "POST",
        headers: { "Content-Type": "image/png", Authorization: "Bearer " + at },
        body: png,
      });
      assert.equal(upload.status, 201);
      const { data: media } = await upload.json();
      const image = await fetch(base + media.path);
      assert.equal(image.headers.get("content-type"), "image/png");
      assert.deepEqual(Buffer.from(await image.arrayBuffer()), png);
      assert.equal(
        (
          await call(
            "/admin/cms/media/" + media.id,
            "PATCH",
            { archived: true },
            at,
          )
        )[0],
        200,
      );
      assert.equal((await fetch(base + media.path)).status, 200);
      const invalid = await fetch(base + "/admin/cms/media", {
        method: "POST",
        headers: { "Content-Type": "image/png", Authorization: "Bearer " + at },
        body: Buffer.from("not an image"),
      });
      assert.equal(invalid.status, 415);
    } finally {
      if (server) await new Promise((resolve) => server.close(resolve));
      if (
        mongoose.connection.readyState === 1 &&
        mongoose.connection.name === name
      )
        await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  },
);
