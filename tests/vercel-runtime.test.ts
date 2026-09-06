import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import ts from "typescript";

test("emitted Vercel API starts in plain Node ESM without tsx or alias resolution", async()=>{
  const cache=path.resolve("node_modules/.cache");
  await mkdir(cache,{recursive:true});
  const directory=await mkdtemp(path.join(cache,"spin2dine-esm-"));
  try {
    await writeFile(path.join(directory,"package.json"),JSON.stringify({type:"module"}));
    for(const file of ["api/index.ts","server/routes.ts","server/storage.ts","server/places-router.ts","shared/schema.ts"]) {
      const output=ts.transpileModule(await readFile(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
      const target=path.join(directory,file.replace(/\.ts$/,".js"));
      await mkdir(path.dirname(target),{recursive:true});await writeFile(target,output);
    }
    const script=`import handler from './api/index.js';
      import {createServer} from 'node:http';
      import assert from 'node:assert/strict';
      const server=createServer(handler);
      await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
      try {
        const origin='http://127.0.0.1:'+server.address().port;
        const response=await fetch(origin+'/api/places/search',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({location:'invalid'})});
        assert.equal(response.status,400);
        assert.equal((await fetch(origin+'/api/unknown')).status,404);
        console.log('Emitted API handles requests');
      } finally {await new Promise(resolve=>server.close(resolve));}`;
    await writeFile(path.join(directory,"verify.mjs"),script);
    const {stdout}=await promisify(execFile)(process.execPath,["verify.mjs"],{cwd:directory,env:{...process.env,NODE_OPTIONS:""},timeout:20000});
    assert.match(stdout,/Emitted API handles requests/);
  } finally {
    if(path.dirname(directory)!==cache)throw new Error("Unexpected runtime test directory");
    await rm(directory,{recursive:true,force:true});
  }
});
