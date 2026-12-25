// import {readdirSync} from 'node:fs';import {join} from 'node:path';import {spawnSync} from 'node:child_process';
// let count=0;function check(dir){for(const d of readdirSync(dir,{withFileTypes:true})){const p=join(dir,d.name);if(d.isDirectory())check(p);else if(p.endsWith('.js')){const r=spawnSync(process.execPath,['--check',p],{stdio:'inherit'});if(r.status!==0)process.exit(1);count++;}}}for(const dir of ['src','scripts','tests'])check(dir);console.log(`${count} JavaScript files passed syntax checks.`);


import { readdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
let count = 0;
function check(dir) {
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, d.name);
    if (d.isDirectory()) check(p);
    else if (p.endsWith(".js")) {
      const r = spawnSync(process.execPath, ["--check", p], {
        stdio: "inherit",
      });
      if (r.status !== 0) process.exit(1);
      count++;
    }
  }
}
for (const dir of ["src", "scripts", "tests"]) check(dir);
console.log(`${count} JavaScript files passed syntax checks.`);
