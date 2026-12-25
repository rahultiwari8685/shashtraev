// import test from 'node:test';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
// test('HTTP auth, moderation, filters and concurrent rental conflict', {skip:!process.env.TEST_MONGODB_URI},async()=>{const {default:mongoose}=await import('mongoose');const {connectDB,disconnectDB}=await import('../src/config/db.js');const {createApp}=await import('../src/app.js');const {User}=await import('../src/models/index.js');const {hashPassword}=await import('../src/lib/core.js');const {signToken}=await import('../src/middleware/auth.js');const db='autodeal_test_'+randomUUID().replaceAll('-','');const uri=new URL(process.env.TEST_MONGODB_URI);uri.pathname='/'+db;const config={mongoUri:uri.toString(),jwtSecret:'test-only-secret-123456789012345678901234567890',origins:[],trustProxy:false};let server;try{await connectDB(config.mongoUri);server=createApp(config).listen(0);await new Promise(resolve=>server.once('listening',resolve));const base=`http://127.0.0.1:${server.address().port}/api`;async function call(path,method='GET',body,token){const r=await fetch(base+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});return [r.status,await r.json()];}const admin=await User.create({name:'Admin',email:'admin@example.test',passwordHash:await hashPassword('test-password-123'),role:'admin'});const at=signToken(admin,config);const [rs,reg]=await call('/auth/register','POST',{name:'Customer',email:'customer@example.test',password:'test-password-123'});assert.equal(rs,201);const ct=reg.data.token;const vehicle={make:'BMW',model:'X1',year:2022,body:'SUV',price:30000,km:2000,fuel:'Diesel',gear:'Automatic',condition:'Used',doors:5,photo:'https://example.com/car.jpg',listingType:'both',dailyRate:50};assert.equal((await call('/vehicles','POST',vehicle,ct))[0],403);const [vs,v]=await call('/vehicles','POST',vehicle,at);assert.equal(vs,201);const id=v.data.id;assert.equal((await call('/vehicles/'+id))[0],404);assert.equal((await call('/admin/vehicles/'+id+'/status','PATCH',{status:'published'},at))[0],200);assert.equal((await call('/vehicles?make=BMW'))[1].pagination.total,1);const start=new Date(Date.now()+86400000*3).toISOString().slice(0,10),end=new Date(Date.now()+86400000*5).toISOString().slice(0,10);const body={vehicleId:id,startDate:start,endDate:end};const result=await Promise.all([call('/bookings','POST',body,ct),call('/bookings','POST',body,ct)]);assert.deepEqual(result.map(x=>x[0]).sort(),[201,409]);const booking=result.find(x=>x[0]===201)[1].data;assert.equal(booking.total,100);assert.equal((await call('/bookings/'+booking._id+'/cancel','PATCH',{},ct))[0],200);assert.equal((await call('/bookings','POST',body,ct))[0],201);}finally{if(server)await new Promise(resolve=>server.close(resolve));if(mongoose.connection.readyState===1)await mongoose.connection.dropDatabase();await disconnectDB();}});


import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
test(
  "HTTP auth, moderation, filters and concurrent rental conflict",
  { skip: !process.env.TEST_MONGODB_URI },
  async () => {
    const { default: mongoose } = await import("mongoose");
    const { connectDB, disconnectDB } = await import("../src/config/db.js");
    const { createApp } = await import("../src/app.js");
    const { User } = await import("../src/models/index.js");
    const { hashPassword } = await import("../src/lib/core.js");
    const { signToken } = await import("../src/middleware/auth.js");
    const db = "autodeal_test_" + randomUUID().replaceAll("-", "");
    const uri = new URL(process.env.TEST_MONGODB_URI);
    uri.pathname = "/" + db;
    const config = {
      mongoUri: uri.toString(),
      jwtSecret: "test-only-secret-123456789012345678901234567890",
      origins: [],
      trustProxy: false,
    };
    let server;
    try {
      await connectDB(config.mongoUri);
      server = createApp(config).listen(0);
      await new Promise((resolve) => server.once("listening", resolve));
      const base = `http://127.0.0.1:${server.address().port}/api`;
      async function call(path, method = "GET", body, token) {
        const r = await fetch(base + path, {
          method,
          headers: {
            ...(body ? { "Content-Type": "application/json" } : {}),
            ...(token ? { Authorization: "Bearer " + token } : {}),
          },
          body: body ? JSON.stringify(body) : undefined,
        });
        return [r.status, await r.json()];
      }
      const admin = await User.create({
        name: "Admin",
        email: "admin@example.test",
        passwordHash: await hashPassword("test-password-123"),
        role: "admin",
      });
      const at = signToken(admin, config);
      const [rs, reg] = await call("/auth/register", "POST", {
        name: "Customer",
        email: "customer@example.test",
        password: "test-password-123",
      });
      assert.equal(rs, 201);
      const ct = reg.data.token;
      const vehicle = {
        make: "BMW",
        model: "X1",
        year: 2022,
        body: "SUV",
        price: 30000,
        km: 2000,
        fuel: "Diesel",
        gear: "Automatic",
        condition: "Used",
        doors: 5,
        photo: "https://example.com/car.jpg",
        listingType: "both",
        dailyRate: 50,
      };
      assert.equal((await call("/vehicles", "POST", vehicle, ct))[0], 403);
      const [vs, v] = await call("/vehicles", "POST", vehicle, at);
      assert.equal(vs, 201);
      const id = v.data.id;
      assert.equal((await call("/vehicles/" + id))[0], 404);
      assert.equal(
        (
          await call(
            "/admin/vehicles/" + id + "/status",
            "PATCH",
            { status: "published" },
            at,
          )
        )[0],
        200,
      );
      assert.equal((await call("/vehicles?make=BMW"))[1].pagination.total, 1);
      const start = new Date(Date.now() + 86400000 * 3)
          .toISOString()
          .slice(0, 10),
        end = new Date(Date.now() + 86400000 * 5).toISOString().slice(0, 10);
      const body = { vehicleId: id, startDate: start, endDate: end };
      const result = await Promise.all([
        call("/bookings", "POST", body, ct),
        call("/bookings", "POST", body, ct),
      ]);
      assert.deepEqual(result.map((x) => x[0]).sort(), [201, 409]);
      const booking = result.find((x) => x[0] === 201)[1].data;
      assert.equal(booking.total, 100);
      assert.equal(
        (
          await call("/bookings/" + booking._id + "/cancel", "PATCH", {}, ct)
        )[0],
        200,
      );
      assert.equal((await call("/bookings", "POST", body, ct))[0], 201);
    } finally {
      if (server) await new Promise((resolve) => server.close(resolve));
      if (mongoose.connection.readyState === 1)
        await mongoose.connection.dropDatabase();
      await disconnectDB();
    }
  },
);
