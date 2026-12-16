
import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { createRequire } from "node:module";
import { createServer, connect } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { API,REALTIME_PATH,REALTIME_STATUS,REALTIME_VERSION,REALTIME_EVENTS as E } from "../packages/shared/dist/index.js";
import { localDatabaseUrl } from "../apps/server/dist/database/database-url.js";
import { freePort } from "./system-fixture.mjs";

const require = createRequire(new URL("../apps/web/package.json",import.meta.url));
export const {io} = require("socket.io-client");
export const ORIGIN="http://localhost:5173";
export const namespace=()=> "test-"+randomUUID().replaceAll("-","").slice(0,22);

export function fixtureUrl() {
  if (process.env.NODE_ENV==="production") throw new Error("Tests are disabled in production");
  const url = new URL(process.env.TEST_REDIS_URL ?? "redis://127.0.0.1");
  if (url.protocol!=="redis:" || !["127.0.0.1","localhost"].includes(url.hostname) || url.pathname!=="/15" ||
      !url.password || !url.port || url.hash || url.search) {
    throw new Error("Provide TEST_REDIS_URL for the isolated, password-protected loopback Redis database /15");
  }
  return url;
}

export async function until(fn,ms=10000,interval=100) {
  const end=Date.now()+ms;
  while (Date.now()<end) {
    try {const result=await fn();if (result) return result;} catch { /* retry a transition */ }
    await delay(interval);
  }
  throw new Error("Timed out waiting for fixture");
}

export async function startBackend(t,redisUrl=fixtureUrl().toString(),prefix=namespace(),extra={}) {
  const port=await freePort();
  const base="http://127.0.0.1:"+port;
  const config={
    ...process.env,NODE_ENV:"test",LOCAL_SOLO_EDITORIAL:"false",CORE_MULTIPLAYER_ENABLED:"false",PORT:String(port),CORS_ORIGINS:ORIGIN,
    WEBSOCKET_ALLOWED_ORIGINS:ORIGIN,REDIS_URL:redisUrl,REDIS_KEY_PREFIX:prefix,
    WEBSOCKET_TEST_MODE:"true",LOG_LEVEL:"WARN",
    DATABASE_URL:process.env.TEST_DATABASE_URL ? localDatabaseUrl(process.env.TEST_DATABASE_URL,"test") : "",
    ...extra,
  };
  const child=fork("tests/realtime-process.mjs",[],{env:config,stdio:["ignore","pipe","pipe","ipc"]});
  let output="";
  for (const stream of [child.stdout,child.stderr]) stream.on("data",bytes=>{output=(output+bytes.toString()).slice(-30000);});
  const exited=once(child,"exit");
  async function close() {
    if (child.connected) child.send("shutdown",()=>{});
    const watchdog=setTimeout(()=>{if (child.exitCode===null && child.signalCode===null) child.kill();},4500);
    try {await exited;} finally {clearTimeout(watchdog);}
  }
  t.after(close);
  try {
    await until(async()=>{
      const live=await fetch(base+API.live);
      if (!live.ok) return false;
      if (config.WEBSOCKET_TEST_MODE!=="true" || config.NODE_ENV==="production") return true;
      const status=await fetch(base+REALTIME_STATUS);
      return (await status.json()).data?.gateway==="available";
    });
  } catch {
    throw new Error("Backend setup failed: "+output.slice(-1000));
  }
  return {
    base,port,prefix,close,output:()=>output,
    async metrics() {
      const result=once(child,"message");
      child.send("metrics");
      return (await result)[0];
    },
  };
}

export function notification(socket,eventName,predicate=()=>true,ms=5000) {
  let cleanup;
  const value=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{
      cleanup();
      reject(new Error("Missing notification: "+eventName));
    },ms);
    function match(event) {if(predicate(event)) {cleanup();resolve(event);}}
    cleanup=()=>{clearTimeout(timer);socket.off(eventName,match);};
    socket.on(eventName,match);
  });
  return {value,cancel:()=>cleanup()};
}
export async function openClient(t,base,options={}) {
  const {origin=ORIGIN,auth={protocolVersion:REALTIME_VERSION},expectError,...override}=options;
  const socket=io(base,{
    path:REALTIME_PATH,transports:["websocket"],extraHeaders:{Origin:origin},autoConnect:false,
    forceNew:true,reconnection:false,timeout:3000,auth,...override,
  });
  t.after(()=>socket.disconnect());
  return connectClient(socket,expectError);
}
export async function connectClient(socket,expectError=false) {
  const ready=notification(socket,expectError ? "connect_error" : E.ready);
  const failure=expectError ? undefined : notification(socket,"connect_error");
  try {
    socket.connect();
    const result=await (failure
      ? Promise.race([ready.value,failure.value.then(err=>{throw new Error("Handshake failed: "+(err.data?.data?.code ?? err.message));})])
      : ready.value);
    return {socket,ready:result};
  } finally {
    ready.cancel();
    failure?.cancel();
  }
}
export function request(socket,name,data,requestId=randomUUID(),protocolVersion=REALTIME_VERSION) {
  return socket.timeout(3000).emitWithAck(name,{protocolVersion,requestId,data});
}
export async function action(socket,name,data) {
  const ack=await request(socket,name,data);
  assert.ok(ack.ok,name+": "+ack.event.data.code);
  assert.equal(ack.event.protocolVersion,REALTIME_VERSION);
  assert.match(ack.event.eventId,/^[0-9a-f-]{36}$/);
  assert.ok(Number.isFinite(Date.parse(ack.event.timestamp)));
  return ack.event;
}

export async function proxy(t,originPort,host="127.0.0.1") {
  let active=true;
  const pairs=new Set();
  const server=createServer(socket=>{
    if (!active) {socket.destroy();return;}
    const upstream=connect(originPort,host);
    pairs.add(socket);pairs.add(upstream);
    function stop() {socket.destroy();upstream.destroy();pairs.delete(socket);pairs.delete(upstream);}
    socket.on("error",stop).on("close",stop);
    upstream.on("error",stop).on("close",stop);
    socket.pipe(upstream).pipe(socket);
  });
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  function pause() {active=false;for(const socket of pairs) socket.destroy();}
  t.after(()=>{pause();return new Promise(resolve=>server.close(resolve));});
  return {port:server.address().port,pause,resume:()=>{active=true;}};
}
