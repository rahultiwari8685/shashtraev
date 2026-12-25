// import {readFile} from 'node:fs/promises';import {loadConfig} from '../src/config/env.js';import {connectDB,disconnectDB} from '../src/config/db.js';import {ensureAdmin} from './admin.js';import {Vehicle,Brand,Category,Blog} from '../src/models/index.js';import {slugify} from '../src/lib/core.js';
// try{const config=loadConfig();if(config.production)throw new Error('Demo seeding disabled in production');await connectDB(config.mongoUri);const owner=await ensureAdmin();const cars=JSON.parse(await readFile(new URL('./demo-vehicles.json',import.meta.url),'utf8'));for(const [i,{id,...car}] of cars.entries()){await Vehicle.updateOne({slug:id},{$setOnInsert:{...car,slug:id,owner:owner._id,status:'published',featured:i<3,listingType:i<3?'both':'sale',dailyRate:i<3?65+i*20:0,description:'Illustrative demo listing, not a real offer.'}},{upsert:true,runValidators:true});for(const [m,name] of [[Brand,car.make],[Category,car.body]])await m.updateOne({slug:slugify(name)},{$setOnInsert:{slug:slugify(name),name}},{upsert:true});}await Blog.updateOne({slug:'used-car-guide'},{$setOnInsert:{slug:'used-car-guide',title:'What to check before buying a used car',text:'Review service records and arrange an independent inspection.',photo:cars[0].photo,status:'published',author:owner._id}},{upsert:true});console.log('Demo seed complete (9 vehicle slugs; existing records preserved).');}catch(e){console.error(e.message);process.exitCode=1;}finally{await disconnectDB();}


import { readFile } from "node:fs/promises";
import { loadConfig } from "../src/config/env.js";
import { connectDB, disconnectDB } from "../src/config/db.js";
import { ensureAdmin } from "./admin.js";
import { Vehicle, Brand, Category, Blog } from "../src/models/index.js";
import { slugify } from "../src/lib/core.js";
try {
  const config = loadConfig();
  if (config.production) throw new Error("Demo seeding disabled in production");
  await connectDB(config.mongoUri);
  const owner = await ensureAdmin();
  const cars = JSON.parse(
    await readFile(new URL("./demo-vehicles.json", import.meta.url), "utf8"),
  );
  for (const [i, { id, ...car }] of cars.entries()) {
    await Vehicle.updateOne(
      { slug: id },
      {
        $setOnInsert: {
          ...car,
          slug: id,
          owner: owner._id,
          status: "published",
          featured: i < 3,
          listingType: i < 3 ? "both" : "sale",
          dailyRate: i < 3 ? 65 + i * 20 : 0,
          description: "Illustrative demo listing, not a real offer.",
        },
      },
      { upsert: true, runValidators: true },
    );
    for (const [m, name] of [
      [Brand, car.make],
      [Category, car.body],
    ])
      await m.updateOne(
        { slug: slugify(name) },
        { $setOnInsert: { slug: slugify(name), name } },
        { upsert: true },
      );
  }
  await Blog.updateOne(
    { slug: "used-car-guide" },
    {
      $setOnInsert: {
        slug: "used-car-guide",
        title: "What to check before buying a used car",
        text: "Review service records and arrange an independent inspection.",
        photo: cars[0].photo,
        status: "published",
        author: owner._id,
      },
    },
    { upsert: true },
  );
  console.log(
    "Demo seed complete (9 vehicle slugs; existing records preserved).",
  );
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
